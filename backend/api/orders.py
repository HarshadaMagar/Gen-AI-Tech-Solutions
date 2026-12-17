import json
from uuid import uuid4

from flask import Blueprint, current_app, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from ..extensions import db
from ..models import CartItem, Order, OrderItem, User
from ..serializers import serialize_order
from ..services.payments import (
    PaymentConfigurationError,
    PaymentProviderError,
    create_razorpay_order,
    verify_payment_signature,
    verify_webhook_signature,
)

orders_api = Blueprint("orders", __name__)
payments_api = Blueprint("payments", __name__)
COURSE_HANDBOOKS = {
    "course-rag-agentic-ai": "rag-agentic-ai",
    "course-python-programming": "python-programming",
    "course-machine-learning": "machine-learning",
    "course-langchain-langgraph": "langchain-langgraph",
}


@orders_api.post("")
@jwt_required()
def create_order():
    user_id = int(get_jwt_identity())
    cart_items = CartItem.query.filter_by(user_id=user_id).join(CartItem.material).all()
    if not cart_items:
        return jsonify({"error": "Your cart is empty."}), 409
    if any(item.material.kind not in {"study_material", "course"} for item in cart_items):
        return jsonify({"error": "Remove unavailable materials before checkout."}), 409
    if any(
        item.material.kind == "study_material" and item.material.price_paise == 0
        for item in cart_items
    ):
        return jsonify({"error": "Free study materials cannot be purchased."}), 409
    if any(item.material.price_paise is None for item in cart_items):
        return jsonify({"error": "Remove unavailable materials before checkout."}), 409
    if any(
        item.material.kind == "study_material" and not item.material.pdf_filename
        for item in cart_items
    ):
        return jsonify({"error": "Remove materials whose PDFs have not been uploaded before checkout."}), 409

    included_handbooks = {}
    for item in cart_items:
        handbook_slug = COURSE_HANDBOOKS.get(item.material.slug)
        if item.material.kind != "course" or not handbook_slug:
            continue
        handbook = Material.query.filter_by(
            slug=handbook_slug, kind="study_material", active=True
        ).first()
        if handbook is None or not handbook.pdf_filename:
            return jsonify({"error": f"The included PDF handbook for {item.material.title} has not been uploaded yet."}), 409
        included_handbooks[handbook.id] = handbook

    total_paise = sum(
        item.material.price_paise * item.quantity for item in cart_items
    )
    order_id = str(uuid4())
    try:
        razorpay_order = create_razorpay_order(total_paise, order_id)
    except PaymentConfigurationError as error:
        return jsonify({"error": str(error)}), 503
    except PaymentProviderError as error:
        return jsonify({"error": str(error)}), 502

    order = Order(
        id=order_id,
        user_id=user_id,
        total_paise=total_paise,
        razorpay_order_id=razorpay_order["id"],
    )
    for item in cart_items:
        order.items.append(
            OrderItem(
                material_id=item.material_id,
                title=item.material.title,
                quantity=item.quantity,
                unit_price_paise=item.material.price_paise,
            )
        )
        handbook_slug = COURSE_HANDBOOKS.get(item.material.slug)
        handbook = next(
            (entry for entry in included_handbooks.values() if entry.slug == handbook_slug),
            None,
        )
        if handbook is not None:
            order.items.append(
                OrderItem(
                    material_id=handbook.id,
                    title=f"{handbook.title} handbook (included)",
                    quantity=item.quantity,
                    unit_price_paise=0,
                )
            )
    db.session.add(order)
    db.session.commit()

    user = db.session.get(User, user_id)
    return jsonify(
        {
            "order": serialize_order(order),
            "payment": {
                "keyId": current_app.config["RAZORPAY_KEY_ID"],
                "orderId": razorpay_order["id"],
                "amount": total_paise,
                "currency": "INR",
                "prefill": {"name": user.name, "email": user.email},
            },
        }
    ), 201


@orders_api.get("")
@jwt_required()
def list_orders():
    user_id = int(get_jwt_identity())
    orders = Order.query.filter_by(user_id=user_id).order_by(Order.created_at.desc()).all()
    return jsonify({"items": [serialize_order(order) for order in orders]})


@orders_api.post("/<order_id>/verify")
@jwt_required()
def verify_order(order_id):
    user_id = int(get_jwt_identity())
    order = Order.query.filter_by(id=order_id, user_id=user_id).first()
    if order is None:
        return jsonify({"error": "Order not found."}), 404
    if order.status == "paid":
        return jsonify({"order": serialize_order(order)})

    payload = request.get_json()
    if not isinstance(payload, dict):
        return jsonify({"error": "A JSON request body is required."}), 400
    razorpay_order_id = payload.get("razorpay_order_id")
    payment_id = payload.get("razorpay_payment_id")
    signature = payload.get("razorpay_signature")
    if (
        razorpay_order_id != order.razorpay_order_id
        or not payment_id
        or not signature
    ):
        return jsonify({"error": "Payment details do not match this order."}), 400
    try:
        is_valid = verify_payment_signature(
            razorpay_order_id, payment_id, signature
        )
    except PaymentConfigurationError as error:
        return jsonify({"error": str(error)}), 503
    if not is_valid:
        return jsonify({"error": "Payment signature verification failed."}), 400

    order.razorpay_payment_id = payment_id
    order.status = "paid"
    CartItem.query.filter_by(user_id=user_id).delete()
    db.session.commit()
    return jsonify({"order": serialize_order(order)})


@payments_api.post("/razorpay/webhook")
def razorpay_webhook():
    raw_body = request.get_data(cache=True)
    signature = request.headers.get("X-Razorpay-Signature", "")
    try:
        if not verify_webhook_signature(raw_body, signature):
            return jsonify({"error": "Webhook signature verification failed."}), 400
    except PaymentConfigurationError as error:
        return jsonify({"error": str(error)}), 503

    try:
        payload = json.loads(raw_body)
    except (TypeError, ValueError):
        return jsonify({"error": "Webhook body is not valid JSON."}), 400
    if payload.get("event") != "payment.captured":
        return jsonify({"message": "Event received."})
    payment = payload.get("payload", {}).get("payment", {}).get("entity", {})
    razorpay_order_id = payment.get("order_id")
    payment_id = payment.get("id")
    if not razorpay_order_id or not payment_id:
        return jsonify({"error": "Webhook payment details are incomplete."}), 400
    if payment.get("status") != "captured":
        return jsonify({"error": "Payment has not been captured."}), 409
    order = Order.query.filter_by(razorpay_order_id=razorpay_order_id).first()
    if order is None:
        return jsonify({"error": "Order not found."}), 404
    if order.status != "paid":
        order.status = "paid"
        order.razorpay_payment_id = payment_id
        CartItem.query.filter_by(user_id=order.user_id).delete()
        db.session.commit()
    return jsonify({"message": "Payment recorded."})


@orders_api.get("/<order_id>")
@jwt_required()
def get_order(order_id):
    user_id = int(get_jwt_identity())
    order = Order.query.filter_by(id=order_id, user_id=user_id).first()
    if order is None:
        return jsonify({"error": "Order not found."}), 404
    return jsonify({"order": serialize_order(order)})
