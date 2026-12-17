import re
from datetime import timedelta

from flask import Blueprint, current_app, jsonify, request
from flask_jwt_extended import (
    create_access_token,
    get_csrf_token,
    get_jwt,
    get_jwt_identity,
    jwt_required,
    set_access_cookies,
    unset_jwt_cookies,
)
from sqlalchemy.exc import IntegrityError
from werkzeug.security import check_password_hash, generate_password_hash

from ..extensions import db
from ..models import User
from ..serializers import serialize_user

auth_api = Blueprint("auth", __name__)
EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
PHONE_PATTERN = re.compile(r"^[6-9]\d{9}$")


def _session_response(user, status=200, remember_me=False):
    lifetime = (
        timedelta(days=30)
        if remember_me
        else current_app.config["JWT_ACCESS_TOKEN_EXPIRES"]
    )
    access_token = create_access_token(identity=str(user.id), expires_delta=lifetime)
    response = jsonify(
        {
            "user": serialize_user(user),
            "csrfToken": get_csrf_token(access_token),
        }
    )
    set_access_cookies(
        response,
        access_token,
        max_age=int(lifetime.total_seconds()) if remember_me else None,
    )
    return response, status


@auth_api.post("/register")
def register():
    payload = request.get_json()
    if not isinstance(payload, dict):
        return jsonify({"error": "A JSON request body is required."}), 400

    name = str(payload.get("name", "")).strip()
    email = str(payload.get("email", "")).strip().lower()
    phone_number = str(payload.get("phoneNumber", "")).strip()
    password = payload.get("password")
    if not name or len(name) > 120:
        return jsonify({"error": "Enter a name between 1 and 120 characters."}), 400
    if not EMAIL_PATTERN.fullmatch(email) or len(email) > 254:
        return jsonify({"error": "Enter a valid email address."}), 400
    if not PHONE_PATTERN.fullmatch(phone_number):
        return jsonify({"error": "Enter a valid 10-digit Indian mobile number."}), 400
    if not isinstance(password, str) or len(password) < 8:
        return jsonify({"error": "Password must contain at least 8 characters."}), 400

    user = User(
        name=name,
        email=email,
        phone_number=phone_number,
        password_hash=generate_password_hash(password),
        role="user",
    )
    db.session.add(user)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "An account with this email already exists."}), 409
    return _session_response(user, 201)


@auth_api.post("/login")
def login():
    payload = request.get_json()
    if not isinstance(payload, dict):
        return jsonify({"error": "A JSON request body is required."}), 400
    email = str(payload.get("email", "")).strip().lower()
    password = payload.get("password")
    remember_me = payload.get("rememberMe", False)
    if not isinstance(remember_me, bool):
        return jsonify({"error": "rememberMe must be a boolean."}), 400
    user = db.session.query(User).filter_by(email=email).first()
    if user is None or not isinstance(password, str) or not check_password_hash(
        user.password_hash, password
    ):
        return jsonify({"error": "Email or password is incorrect."}), 401
    return _session_response(user, remember_me=remember_me)


@auth_api.get("/me")
@jwt_required()
def me():
    user_id = int(get_jwt_identity())
    user = db.session.get(User, user_id)
    if user is None:
        return jsonify({"error": "Account not found."}), 404
    return jsonify({"user": serialize_user(user), "csrfToken": get_jwt()["csrf"]})


@auth_api.post("/logout")
@jwt_required()
def logout():
    response = jsonify({"message": "Signed out."})
    unset_jwt_cookies(response)
    return response
