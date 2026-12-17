from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from ..extensions import db
from ..models import CartItem, Material
from ..serializers import serialize_cart

cart_api = Blueprint("cart", __name__)


def _user_id():
    return int(get_jwt_identity())


def _cart_items():
    return (
        CartItem.query.filter_by(user_id=_user_id())
        .join(Material)
        .order_by(CartItem.id)
        .all()
    )


@cart_api.get("")
@jwt_required()
def get_cart():
    return jsonify(serialize_cart(_cart_items()))


@cart_api.post("/items")
@jwt_required()
def add_item():
    payload = request.get_json()
    if not isinstance(payload, dict):
        return jsonify({"error": "A JSON request body is required."}), 400
    slug = str(payload.get("materialId", "")).strip()
    quantity = payload.get("quantity", 1)
    if not isinstance(quantity, int) or isinstance(quantity, bool) or not 1 <= quantity <= 10:
        return jsonify({"error": "Quantity must be an integer from 1 to 10."}), 400
    material = Material.query.filter(
        Material.slug == slug,
        Material.active.is_(True),
        Material.kind.in_(["study_material", "course"]),
    ).first()
    if material is None:
        return jsonify({"error": "Product not found."}), 404
    if material.kind == "study_material" and material.price_paise == 0:
        return jsonify({"error": "Free study materials are downloaded directly, not purchased."}), 409
    if material.price_paise is None:
        return jsonify({"error": "This product is not available to purchase yet."}), 409
    if material.kind == "study_material" and not material.pdf_filename:
        return jsonify({"error": "This study material is not available because its PDF has not been uploaded yet."}), 409

    item = CartItem.query.filter_by(user_id=_user_id(), material_id=material.id).first()
    if item is None:
        item = CartItem(user_id=_user_id(), material_id=material.id, quantity=quantity)
        db.session.add(item)
    else:
        item.quantity = min(item.quantity + quantity, 10)
    db.session.commit()
    return jsonify(serialize_cart(_cart_items())), 200


@cart_api.patch("/items/<slug>")
@jwt_required()
def update_item(slug):
    payload = request.get_json()
    quantity = payload.get("quantity") if isinstance(payload, dict) else None
    if not isinstance(quantity, int) or isinstance(quantity, bool) or not 1 <= quantity <= 10:
        return jsonify({"error": "Quantity must be an integer from 1 to 10."}), 400
    item = (
        CartItem.query.join(Material)
        .filter(CartItem.user_id == _user_id(), Material.slug == slug)
        .first()
    )
    if item is None:
        return jsonify({"error": "Cart item not found."}), 404
    item.quantity = quantity
    db.session.commit()
    return jsonify(serialize_cart(_cart_items()))


@cart_api.delete("/items/<slug>")
@jwt_required()
def remove_item(slug):
    item = (
        CartItem.query.join(Material)
        .filter(CartItem.user_id == _user_id(), Material.slug == slug)
        .first()
    )
    if item is None:
        return jsonify({"error": "Cart item not found."}), 404
    db.session.delete(item)
    db.session.commit()
    return jsonify(serialize_cart(_cart_items()))
