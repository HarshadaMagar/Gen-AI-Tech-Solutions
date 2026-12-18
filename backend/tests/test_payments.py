import hashlib
import hmac
import json
from io import BytesIO
from urllib.error import HTTPError

import pytest

from backend.extensions import db
from backend.models import CartItem, Material, Order, User
from backend.services.payments import PaymentProviderError, create_razorpay_order


def test_razorpay_rejection_surfaces_provider_diagnostic(app, monkeypatch):
    body = json.dumps(
        {
            "error": {
                "description": "Access Denied",
                "code": "BAD_REQUEST_ERROR",
                "field": "key_id",
            }
        }
    ).encode()
    error = HTTPError(
        "https://api.razorpay.com/v1/orders",
        403,
        "Forbidden",
        None,
        BytesIO(body),
    )

    def reject_order(*_args, **_kwargs):
        raise error

    monkeypatch.setattr("backend.services.payments.urlopen", reject_order)

    with app.app_context(), pytest.raises(
        PaymentProviderError,
        match=r"HTTP 403, code=BAD_REQUEST_ERROR, field=key_id",
    ):
        create_razorpay_order(100, "test-receipt")


def _create_order(app, client, csrf_token, monkeypatch):
    headers = {"X-CSRF-TOKEN": csrf_token}
    with app.app_context():
        material = Material.query.filter_by(slug="python-programming").one()
        material.pdf_filename = "python-programming.pdf"
        db.session.commit()
    client.post(
        "/api/cart/items",
        json={"materialId": "python-programming", "quantity": 1},
        headers=headers,
    )
    monkeypatch.setattr(
        "backend.api.orders.create_razorpay_order",
        lambda amount, receipt: {"id": "razorpay-order-123", "amount": amount},
    )
    response = client.post("/api/orders", json={}, headers=headers)
    assert response.status_code == 201
    assert response.json["payment"]["amount"] == 100
    return response.json["order"], headers


def test_checkout_verifies_payment_signature_and_clears_cart(
    app, signed_in_client, monkeypatch
):
    client, csrf_token = signed_in_client
    order, headers = _create_order(app, client, csrf_token, monkeypatch)
    payment_id = "razorpay-payment-456"
    signature = hmac.new(
        b"rzp_test_secret",
        f"razorpay-order-123|{payment_id}".encode(),
        hashlib.sha256,
    ).hexdigest()

    response = client.post(
        f"/api/orders/{order['id']}/verify",
        json={
            "razorpay_order_id": "razorpay-order-123",
            "razorpay_payment_id": payment_id,
            "razorpay_signature": signature,
        },
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json["order"]["status"] == "paid"
    with app.app_context():
        assert Order.query.filter_by(id=order["id"]).one().status == "paid"
        assert CartItem.query.count() == 0


def test_razorpay_webhook_validates_hmac_and_records_captured_payment(
    app, signed_in_client, monkeypatch
):
    client, csrf_token = signed_in_client
    order, _headers = _create_order(app, client, csrf_token, monkeypatch)
    body = json.dumps(
        {
            "event": "payment.captured",
            "payload": {
                "payment": {
                    "entity": {
                        "order_id": "razorpay-order-123",
                        "id": "razorpay-payment-789",
                        "status": "captured",
                    }
                }
            },
        }
    ).encode()
    signature = hmac.new(
        b"webhook_test_secret", body, hashlib.sha256
    ).hexdigest()

    response = client.post(
        "/api/payments/razorpay/webhook",
        data=body,
        headers={
            "Content-Type": "application/json",
            "X-Razorpay-Signature": signature,
        },
    )

    assert response.status_code == 200
    with app.app_context():
        payment_order = Order.query.filter_by(id=order["id"]).one()
        assert payment_order.status == "paid"
        assert payment_order.razorpay_payment_id == "razorpay-payment-789"
        assert CartItem.query.count() == 0


def test_payment_signature_rejection_does_not_unlock_material(
    app, signed_in_client, monkeypatch
):
    client, csrf_token = signed_in_client
    order, headers = _create_order(app, client, csrf_token, monkeypatch)

    response = client.post(
        f"/api/orders/{order['id']}/verify",
        json={
            "razorpay_order_id": "razorpay-order-123",
            "razorpay_payment_id": "forged-payment",
            "razorpay_signature": "invalid",
        },
        headers=headers,
    )

    assert response.status_code == 400
    assert client.get("/api/materials/python-programming/download").status_code == 403
    with app.app_context():
        assert Order.query.filter_by(id=order["id"]).one().status == "pending"


def test_checkout_rejects_a_pdf_removed_after_adding_to_cart(
    app, signed_in_client, monkeypatch
):
    client, csrf_token = signed_in_client
    headers = {"X-CSRF-TOKEN": csrf_token}
    with app.app_context():
        material = Material.query.filter_by(slug="python-programming").one()
        material.pdf_filename = "python-programming.pdf"
        db.session.commit()
    added = client.post(
        "/api/cart/items",
        json={"materialId": "python-programming"},
        headers=headers,
    )
    assert added.status_code == 200
    with app.app_context():
        material = Material.query.filter_by(slug="python-programming").one()
        material.pdf_filename = None
        db.session.commit()
    monkeypatch.setattr(
        "backend.api.orders.create_razorpay_order",
        lambda *_args: pytest.fail("Payment provider must not be called."),
    )

    response = client.post("/api/orders", json={}, headers=headers)

    assert response.status_code == 409
    assert "PDFs have not been uploaded" in response.json["error"]


def test_checkout_rejects_a_free_material_in_a_stale_cart(
    app, signed_in_client, monkeypatch
):
    client, csrf_token = signed_in_client
    with app.app_context():
        material = Material.query.filter_by(
            slug="full-stack-ai-engineering-roadmap"
        ).one()
        material.pdf_filename = "full-stack-ai-engineering-roadmap.pdf"
        user = User.query.filter_by(email="learner@example.com").one()
        db.session.add(CartItem(user_id=user.id, material_id=material.id))
        db.session.commit()
    monkeypatch.setattr(
        "backend.api.orders.create_razorpay_order",
        lambda *_args: pytest.fail("Payment provider must not be called."),
    )

    response = client.post(
        "/api/orders",
        json={},
        headers={"X-CSRF-TOKEN": csrf_token},
    )

    assert response.status_code == 409
    assert "free" in response.json["error"].lower()
