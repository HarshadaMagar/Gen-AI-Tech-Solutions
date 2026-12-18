from pathlib import Path
import re

import click
from flask import Flask, jsonify
from flask_cors import CORS
from sqlalchemy.engine import make_url
from werkzeug.exceptions import HTTPException
from werkzeug.security import generate_password_hash

from .api.admin import admin_api
from .api.auth import auth_api
from .api.cart import cart_api
from .api.contact import contact_api
from .api.materials import materials_api
from .api.orders import orders_api, payments_api
from .config import Config
from .extensions import db, jwt, migrate
from .models import User
from .seed import seed_default_materials

from razorpay_payment import (
    create_razorpay_order,
    verify_razorpay_payment
)

def _ensure_mysql_database(uri: str) -> None:
    url = make_url(uri)
    if not url.drivername.startswith("mysql") or not url.database:
        return
    if not re.fullmatch(r"[A-Za-z0-9_]+", url.database):
        return
    import pymysql

    connection = pymysql.connect(
        host=url.host or "127.0.0.1",
        port=url.port or 3306,
        user=url.username,
        password=url.password or "",
    )
    try:
        with connection.cursor() as cursor:
            cursor.execute(
                f"CREATE DATABASE IF NOT EXISTS `{url.database}` "
                "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
            )
        connection.commit()
    finally:
        connection.close()


def create_app(test_config=None):
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_object(Config)
    if test_config:
        app.config.update(test_config)

    if app.config["APP_ENV"] == "production":
        secret_key = app.config["SECRET_KEY"]
        jwt_secret_key = app.config["JWT_SECRET_KEY"]
        if (
            not isinstance(secret_key, str)
            or not isinstance(jwt_secret_key, str)
            or len(secret_key) < 32
            or len(jwt_secret_key) < 32
            or secret_key == jwt_secret_key
            or secret_key.startswith("replace-with-")
            or jwt_secret_key.startswith("replace-with-")
        ):
            raise RuntimeError(
                "Production requires distinct SECRET_KEY and JWT_SECRET_KEY "
                "values with at least 32 characters."
            )

    Path(app.config["UPLOAD_FOLDER"]).mkdir(parents=True, exist_ok=True)
    db.init_app(app)
    jwt.init_app(app)
    migrate.init_app(
        app, db, directory=str(Path(__file__).resolve().parent / "migrations")
    )
    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": app.config["CORS_ORIGINS"],
                "supports_credentials": True,
            }
        },
    )

    app.register_blueprint(auth_api, url_prefix="/api/auth")
    app.register_blueprint(materials_api, url_prefix="/api/materials")
    app.register_blueprint(cart_api, url_prefix="/api/cart")
    app.register_blueprint(orders_api, url_prefix="/api/orders")
    app.register_blueprint(payments_api, url_prefix="/api/payments")
    app.register_blueprint(admin_api, url_prefix="/api/admin")
    app.register_blueprint(contact_api, url_prefix="/api/contact")

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok"})

    @app.errorhandler(HTTPException)
    def handle_http_error(error):
        return jsonify({"error": error.description}), error.code

    @jwt.unauthorized_loader
    def missing_token(_reason):
        return jsonify({"error": "Authentication is required."}), 401

    @jwt.invalid_token_loader
    def invalid_token(_reason):
        return jsonify({"error": "The authentication token is invalid."}), 401

    @jwt.expired_token_loader
    def expired_token(_header, _payload):
        return jsonify({"error": "Your session has expired. Please sign in again."}), 401

    if app.config["AUTO_CREATE_DB"]:
        _ensure_mysql_database(app.config["SQLALCHEMY_DATABASE_URI"])
        with app.app_context():
            db.create_all()
            if app.config["SEED_DEFAULT_DATA"]:
                seed_default_materials()

    @app.cli.command("create-admin")
    @click.option("--name", prompt=True)
    @click.option("--email", prompt=True)
    @click.password_option()
    def create_admin(name, email, password):
        """Create an admin account without placing credentials in source."""
        normalized_email = email.strip().lower()
        if db.session.query(User.id).filter_by(email=normalized_email).first():
            raise click.ClickException("A user with that email already exists.")
        if len(password) < 12:
            raise click.ClickException("Admin passwords must be at least 12 characters.")
        db.session.add(
            User(
                name=name.strip(),
                email=normalized_email,
                password_hash=generate_password_hash(password),
                role="admin",
            )
        )
        db.session.commit()
        click.echo(f"Admin account created for {normalized_email}.")

    @app.cli.command("init-db")
    def init_db():
        """Create database tables (use migrations for ongoing production changes)."""
        db.create_all()
        click.echo("Database tables created.")

    return app
