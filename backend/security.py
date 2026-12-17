from functools import wraps

from flask import jsonify
from flask_jwt_extended import get_jwt_identity, jwt_required

from .extensions import db
from .models import User


def admin_required(view):
    @wraps(view)
    @jwt_required()
    def wrapped(*args, **kwargs):
        identity = get_jwt_identity()
        try:
            user_id = int(identity)
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid user identity."}), 401
        user = db.session.get(User, user_id)
        if user is None or user.role != "admin":
            return jsonify({"error": "Administrator access is required."}), 403
        return view(*args, current_user=user, **kwargs)

    return wrapped
