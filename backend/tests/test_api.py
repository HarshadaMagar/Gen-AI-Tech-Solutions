from pathlib import Path

import pytest
from werkzeug.security import check_password_hash, generate_password_hash

from backend.app import create_app
from backend.extensions import db
from backend.models import Material, Order, OrderItem, User
from backend.seed import seed_default_materials


def test_production_rejects_placeholder_or_short_secrets():
    with pytest.raises(RuntimeError, match="Production requires distinct"):
        create_app(
            {
                "APP_ENV": "production",
                "SECRET_KEY": "replace-with-a-unique-random-secret-at-least-32-characters",
                "JWT_SECRET_KEY": "another-secret-that-is-long-enough-for-production",
            }
        )


def test_catalog_is_seeded_searchable_and_does_not_expose_pdf_paths(client):
    response = client.get("/api/materials")

    assert response.status_code == 200
    assert len(response.json["items"]) == 6
    assert [item["price"] for item in response.json["items"]] == [
        499,
        1,
        499,
        499,
        499,
        0,
    ]
    assert all(item["originalPrice"] is None for item in response.json["items"])
    assert "pdf_filename" not in response.json["items"][0]
    assert client.get("/api/materials?q=python").json["items"][0]["id"] == "python-programming"


def test_seed_links_python_pdf_when_file_exists(app):
    upload_folder = Path(app.config["UPLOAD_FOLDER"])
    upload_folder.mkdir(parents=True, exist_ok=True)
    (upload_folder / "python-programming.pdf").write_bytes(b"%PDF-1.4\n")

    with app.app_context():
        material = Material.query.filter_by(slug="python-programming").one()
        db.session.delete(material)
        db.session.commit()

        seed_default_materials()

        material = Material.query.filter_by(slug="python-programming").one()
        assert material.price_paise == 100
        assert material.pdf_filename == "python-programming.pdf"


def test_handbooks_are_not_in_public_catalog_or_routes(client):
    response = client.get("/api/materials")

    assert client.get("/api/handbooks").status_code == 404
    assert all(item["kind"] == "study_material" for item in response.json["items"])


def test_free_roadmap_cannot_be_added_to_paid_cart(signed_in_client):
    client, csrf_token = signed_in_client
    response = client.post(
        "/api/cart/items",
        json={"materialId": "full-stack-ai-engineering-roadmap"},
        headers={"X-CSRF-TOKEN": csrf_token},
    )

    assert response.status_code == 409
    assert "free" in response.json["error"].lower()


def test_priced_material_without_pdf_cannot_be_added_to_cart(
    app, signed_in_client
):
    client, csrf_token = signed_in_client
    response = client.post(
        "/api/cart/items",
        json={"materialId": "python-programming"},
        headers={"X-CSRF-TOKEN": csrf_token},
    )

    assert response.status_code == 409
    assert "PDF has not been uploaded" in response.json["error"]


def test_seed_keeps_existing_study_material_pricing_without_seeding_handbooks(app):
    with app.app_context():
        material = Material.query.filter_by(slug="python-programming").one()
        material.price_paise = 19900
        db.session.commit()

        seed_default_materials()

        assert Material.query.filter_by(kind="handbook").count() == 0
        assert Material.query.filter_by(kind="study_material").count() == 6
        assert Material.query.filter_by(slug="python-programming").one().price_paise == 19900


def test_registration_hashes_password_and_authenticates(client, app):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Test Learner",
            "email": "learner@example.com",
            "phoneNumber": "9876543210",
            "password": "correct-horse-battery",
        },
    )

    assert response.status_code == 201
    assert response.json["user"]["role"] == "user"
    assert response.json["user"]["phoneNumber"] == "9876543210"
    assert response.json["csrfToken"]
    with app.app_context():
        user = User.query.filter_by(email="learner@example.com").one()
        assert user.password_hash != "correct-horse-battery"
        assert check_password_hash(user.password_hash, "correct-horse-battery")

    login = client.post(
        "/api/auth/login",
        json={"email": "learner@example.com", "password": "correct-horse-battery"},
    )
    assert login.status_code == 200
    assert client.get("/api/auth/me").json["user"]["email"] == "learner@example.com"


def test_registration_rejects_missing_or_invalid_indian_mobile(client):
    payload = {
        "name": "Test Learner",
        "email": "learner@example.com",
        "password": "correct-horse-battery",
    }

    missing = client.post("/api/auth/register", json=payload)
    invalid = client.post(
        "/api/auth/register",
        json={**payload, "phoneNumber": "123"},
    )

    assert missing.status_code == 400
    assert invalid.status_code == 400


def test_remember_me_login_uses_a_thirty_day_cookie(signed_in_client):
    client, _csrf_token = signed_in_client
    response = client.post(
        "/api/auth/login",
        json={
            "email": "learner@example.com",
            "password": "correct-horse-battery",
            "rememberMe": True,
        },
    )

    assert response.status_code == 200
    access_cookie = next(
        cookie for cookie in response.headers.getlist("Set-Cookie")
        if cookie.startswith("access_token_cookie=")
    )
    assert "Max-Age=2592000" in access_cookie


def test_cart_requires_authentication_and_uses_server_material(app, signed_in_client):
    assert app.test_client().get("/api/cart").status_code == 401
    client, csrf_token = signed_in_client
    missing_csrf = client.post(
        "/api/cart/items",
        json={"materialId": "python-programming", "quantity": 1},
    )
    assert missing_csrf.status_code == 401
    with app.app_context():
        material = Material.query.filter_by(slug="python-programming").one()
        material.pdf_filename = "python-programming.pdf"
        db.session.commit()

    response = client.post(
        "/api/cart/items",
        json={"materialId": "python-programming", "quantity": 2},
        headers={"X-CSRF-TOKEN": csrf_token},
    )

    assert response.status_code == 200
    assert response.json["total"] == 2
    assert response.json["items"][0]["quantity"] == 2
    assert response.json["items"][0]["material"]["title"] == "Python Programming"


def test_unpaid_users_cannot_download_and_paid_users_can(client, app, signed_in_client):
    client, csrf_token = signed_in_client
    response = client.get("/api/materials/python-programming/download")
    assert response.status_code == 403

    with app.app_context():
        material = Material.query.filter_by(slug="python-programming").one()
        path = Path(app.config["UPLOAD_FOLDER"]) / "python-programming.pdf"
        path.write_bytes(b"%PDF-1.4 test content")
        material.pdf_filename = path.name
        user = User.query.filter_by(email="learner@example.com").one()
        order = Order(id="paid-order", user_id=user.id, total_paise=19900, status="paid")
        order.items.append(
            OrderItem(
                material_id=material.id,
                title=material.title,
                quantity=1,
                unit_price_paise=material.price_paise,
            )
        )
        db.session.add(order)
        db.session.commit()

    response = client.get("/api/materials/python-programming/download")
    assert response.status_code == 200
    assert response.mimetype == "application/pdf"
    assert response.data.startswith(b"%PDF-")


def test_free_roadmap_download_requires_login_and_uploaded_pdf(
    app, signed_in_client
):
    client, _csrf_token = signed_in_client
    assert app.test_client().get(
        "/api/materials/full-stack-ai-engineering-roadmap/download"
    ).status_code == 401
    missing_pdf = client.get(
        "/api/materials/full-stack-ai-engineering-roadmap/download"
    )
    assert missing_pdf.status_code == 404
    assert "not been uploaded" in missing_pdf.json["error"]

    with app.app_context():
        material = Material.query.filter_by(
            slug="full-stack-ai-engineering-roadmap"
        ).one()
        path = Path(app.config["UPLOAD_FOLDER"]) / "full-stack-ai-engineering-roadmap.pdf"
        path.write_bytes(b"%PDF-1.4 roadmap content")
        material.pdf_filename = path.name
        db.session.commit()

    response = client.get(
        "/api/materials/full-stack-ai-engineering-roadmap/download"
    )

    assert response.status_code == 200
    assert response.mimetype == "application/pdf"
    assert response.data.startswith(b"%PDF-")


def test_legacy_paid_handbook_download_remains_available_but_not_in_catalog(
    app, signed_in_client
):
    client, _csrf_token = signed_in_client
    with app.app_context():
        material = Material(
            slug="legacy-python-handbook",
            kind="handbook",
            title="Legacy Python Handbook",
            subtitle="",
            description="Historical purchase",
            pdf_filename="legacy-python-handbook.pdf",
        )
        path = Path(app.config["UPLOAD_FOLDER"]) / material.pdf_filename
        path.write_bytes(b"%PDF-1.4 legacy content")
        user = User.query.filter_by(email="learner@example.com").one()
        order = Order(
            id="legacy-handbook-order",
            user_id=user.id,
            total_paise=100,
            status="paid",
        )
        order.items.append(
            OrderItem(
                material=material,
                title=material.title,
                quantity=1,
                unit_price_paise=100,
            )
        )
        db.session.add(order)
        db.session.commit()

    assert client.get("/api/materials/legacy-python-handbook").status_code == 404
    assert client.get("/api/handbooks").status_code == 404
    download = client.get("/api/materials/legacy-python-handbook/download")
    assert download.status_code == 200
    assert download.data.startswith(b"%PDF-")


def test_admin_routes_reject_regular_users_and_allow_admins(client, app, signed_in_client):
    client, csrf_token = signed_in_client
    denied = client.get("/api/admin/overview")
    assert denied.status_code == 403

    with app.app_context():
        user = User.query.filter_by(email="learner@example.com").one()
        user.role = "admin"
        db.session.add(
            Material(
                slug="legacy-admin-handbook",
                kind="handbook",
                title="Legacy Admin Handbook",
                subtitle="",
                description="Historical record",
            )
        )
        db.session.commit()

    login = client.post(
        "/api/auth/login",
        json={"email": "learner@example.com", "password": "correct-horse-battery"},
    )
    overview = client.get("/api/admin/overview")
    assert login.status_code == 200
    assert overview.status_code == 200
    assert overview.json["counts"]["materials"] == 6
    assert all(
        item["kind"] == "study_material" for item in overview.json["materials"]
    )


def test_admin_cannot_create_a_handbook(client, app, signed_in_client):
    client, _csrf_token = signed_in_client
    with app.app_context():
        user = User.query.filter_by(email="learner@example.com").one()
        user.role = "admin"
        db.session.commit()

    login = client.post(
        "/api/auth/login",
        json={"email": "learner@example.com", "password": "correct-horse-battery"},
    )
    response = client.post(
        "/api/admin/materials",
        json={
            "slug": "new-handbook",
            "title": "New Handbook",
            "subtitle": "PDF guide",
            "kind": "handbook",
        },
        headers={"X-CSRF-TOKEN": login.json["csrfToken"]},
    )

    assert response.status_code == 400
    assert client.get("/api/handbooks").status_code == 404


def test_contact_saves_message_but_reports_missing_smtp(client, app):
    response = client.post(
        "/api/contact",
        json={
            "name": "Visitor",
            "email": "visitor@example.com",
            "message": "I have a question.",
        },
    )

    assert response.status_code == 503
    assert "saved" in response.json["error"]
    with app.app_context():
        from backend.models import ContactMessage

        assert ContactMessage.query.count() == 1


def test_contact_sends_email_to_genaitech_recipient_when_smtp_configured(
    client, app, monkeypatch
):
    sent = {}

    class FakeSMTP:
        def __init__(self, host, port, timeout=None):
            sent["host"] = host
            sent["port"] = port

        def __enter__(self):
            return self

        def __exit__(self, exc_type, exc, tb):
            return False

        def starttls(self):
            sent["tls"] = True

        def login(self, username, password):
            sent["login"] = (username, password)

        def send_message(self, message):
            sent["message"] = message

    monkeypatch.setattr("backend.services.mailer.smtplib.SMTP", FakeSMTP)
    app.config.update(
        {
            "SMTP_HOST": "smtp.gmail.com",
            "SMTP_PORT": 587,
            "SMTP_USERNAME": "genaitechsolutions5@gmail.com",
            "SMTP_PASSWORD": "app-password",
            "SMTP_FROM_EMAIL": "",
            "CONTACT_RECIPIENT": "",
        }
    )

    response = client.post(
        "/api/contact",
        json={
            "name": "Riya",
            "email": "riya@example.com",
            "message": "Which PDF covers LangGraph?",
        },
    )

    assert response.status_code == 201
    assert response.json["recipient"] == "genaitechsolutions5@gmail.com"
    assert "genaitechsolutions5@gmail.com" in response.json["message"]
    assert sent["host"] == "smtp.gmail.com"
    assert sent["port"] == 587
    assert sent["tls"] is True
    assert sent["login"] == ("genaitechsolutions5@gmail.com", "app-password")
    assert sent["message"]["To"] == "genaitechsolutions5@gmail.com"
    assert sent["message"]["From"] == "genaitechsolutions5@gmail.com"
    assert sent["message"]["Reply-To"] == "riya@example.com"
    assert "Which PDF covers LangGraph?" in sent["message"].get_content()


def test_contact_reports_delivery_failure_while_keeping_saved_message(
    client, app, monkeypatch
):
    import smtplib

    class FailingSMTP:
        def __init__(self, host, port, timeout=None):
            pass

        def __enter__(self):
            return self

        def __exit__(self, exc_type, exc, tb):
            return False

        def starttls(self):
            pass

        def login(self, username, password):
            raise smtplib.SMTPAuthenticationError(535, b"Bad credentials")

    monkeypatch.setattr("backend.services.mailer.smtplib.SMTP", FailingSMTP)
    app.config.update(
        {
            "SMTP_HOST": "smtp.gmail.com",
            "SMTP_PORT": 587,
            "SMTP_USERNAME": "genaitechsolutions5@gmail.com",
            "SMTP_PASSWORD": "wrong-password",
            "SMTP_FROM_EMAIL": "genaitechsolutions5@gmail.com",
        }
    )

    response = client.post(
        "/api/contact",
        json={
            "name": "Riya",
            "email": "riya@example.com",
            "message": "Need help with download.",
        },
    )

    assert response.status_code == 503
    assert "saved" in response.json["error"]
    with app.app_context():
        from backend.models import ContactMessage

        assert ContactMessage.query.count() == 1
