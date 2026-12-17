import pytest

from backend.app import create_app
from backend.extensions import db


@pytest.fixture
def app(tmp_path):
    app = create_app(
        {
            "TESTING": True,
            "APP_ENV": "testing",
            "SECRET_KEY": "test-secret-key-with-enough-length-123456",
            "JWT_SECRET_KEY": "different-test-secret-with-enough-length-123456",
            "SQLALCHEMY_DATABASE_URI": f"sqlite:///{tmp_path / 'test.sqlite3'}",
            "UPLOAD_FOLDER": str(tmp_path / "private"),
            "AUTO_CREATE_DB": True,
            "SEED_DEFAULT_DATA": True,
            "JWT_COOKIE_SECURE": False,
            "CORS_ORIGINS": ["http://localhost:5173"],
            "RAZORPAY_KEY_ID": "rzp_test_key",
            "RAZORPAY_KEY_SECRET": "rzp_test_secret",
            "RAZORPAY_WEBHOOK_SECRET": "webhook_test_secret",
            "SMTP_HOST": "",
        }
    )
    yield app
    with app.app_context():
        db.session.remove()
        db.drop_all()


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def signed_in_client(client):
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
    return client, response.json["csrfToken"]
