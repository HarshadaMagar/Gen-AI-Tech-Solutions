import re
from decimal import Decimal, InvalidOperation
from uuid import uuid4

from flask import Blueprint, current_app, jsonify, request
from werkzeug.utils import secure_filename

from ..extensions import db
from ..models import ContactMessage, Material, Order, User
from ..serializers import serialize_material, serialize_order, serialize_user
from ..security import admin_required

admin_api = Blueprint("admin", __name__)
SLUG_PATTERN = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def _payload():
    return request.get_json(silent=True) or request.form


def _price_to_paise(value, field_name):
    if value in (None, ""):
        return None
    try:
        amount = Decimal(str(value))
    except InvalidOperation as error:
        raise ValueError(f"{field_name} must be a valid amount.") from error
    paise = amount * 100
    if amount < 0 or amount > Decimal("1000000"):
        raise ValueError(f"{field_name} is outside the allowed range.")
    if paise != paise.to_integral_value():
        raise ValueError(f"{field_name} can have at most two decimal places.")
    return int(paise)


def _save_pdf(material):
    uploaded = request.files.get("pdf")
    if uploaded is None or not uploaded.filename:
        return None
    if not uploaded.filename.lower().endswith(".pdf"):
        raise ValueError("Only PDF files can be uploaded.")
    uploaded.stream.seek(0)
    if uploaded.stream.read(5) != b"%PDF-":
        raise ValueError("The uploaded file is not a valid PDF.")
    uploaded.stream.seek(0)
    filename = secure_filename(f"{material.slug}-{uuid4().hex}.pdf")
    uploaded.save(f"{current_app.config['UPLOAD_FOLDER']}/{filename}")
    return filename


@admin_api.get("/overview")
@admin_required
def overview(current_user):
    return jsonify(
        {
            "counts": {
                "materials": Material.query.filter_by(
                    active=True, kind="study_material"
                ).count(),
                "users": User.query.count(),
                "orders": Order.query.count(),
                "paidOrders": Order.query.filter_by(status="paid").count(),
            },
            "materials": [
                serialize_material(item)
                for item in Material.query.filter_by(kind="study_material")
                .order_by(Material.created_at.desc())
                .all()
            ],
            "orders": [
                serialize_order(order)
                for order in Order.query.order_by(Order.created_at.desc()).limit(100).all()
            ],
            "users": [
                serialize_user(user)
                for user in User.query.order_by(User.created_at.desc()).limit(100).all()
            ],
            "contacts": [
                {
                    "id": item.id,
                    "name": item.name,
                    "email": item.email,
                    "message": item.message,
                    "createdAt": item.created_at.isoformat(),
                }
                for item in ContactMessage.query.order_by(ContactMessage.created_at.desc())
                .limit(100)
                .all()
            ],
        }
    )


@admin_api.post("/materials")
@admin_required
def create_material(current_user):
    payload = _payload()
    slug = str(payload.get("slug", "")).strip().lower()
    title = str(payload.get("title", "")).strip()
    if not SLUG_PATTERN.fullmatch(slug):
        return jsonify({"error": "Use a lowercase, hyphen-separated material slug."}), 400
    if not title or len(title) > 200:
        return jsonify({"error": "Title must be between 1 and 200 characters."}), 400
    kind = str(payload.get("kind", "study_material")).strip()
    if kind != "study_material":
        return jsonify({"error": "Only study materials can be created."}), 400
    if Material.query.filter_by(slug=slug).first():
        return jsonify({"error": "A material with this slug already exists."}), 409
    try:
        material = Material(
            slug=slug,
            kind="study_material",
            title=title,
            subtitle=str(payload.get("subtitle", "")).strip()[:300],
            description=str(payload.get("description", "")).strip(),
            price_paise=_price_to_paise(payload.get("price"), "price"),
            original_price_paise=_price_to_paise(
                payload.get("originalPrice"), "originalPrice"
            ),
            badge=str(payload.get("badge", "PDF Notes")).strip()[:60],
            active=True,
        )
        material.pdf_filename = _save_pdf(material)
    except ValueError as error:
        return jsonify({"error": str(error)}), 400
    db.session.add(material)
    db.session.commit()
    return jsonify({"item": serialize_material(material)}), 201


@admin_api.patch("/materials/<slug>")
@admin_required
def update_material(current_user, slug):
    material = Material.query.filter_by(
        slug=slug, kind="study_material"
    ).first()
    if material is None:
        return jsonify({"error": "Study material not found."}), 404
    payload = _payload()
    try:
        if "title" in payload:
            title = str(payload["title"]).strip()
            if not title or len(title) > 200:
                raise ValueError("Title must be between 1 and 200 characters.")
            material.title = title
        if "subtitle" in payload:
            material.subtitle = str(payload["subtitle"]).strip()[:300]
        if "description" in payload:
            material.description = str(payload["description"]).strip()
        if "price" in payload:
            material.price_paise = _price_to_paise(payload["price"], "price")
        if "originalPrice" in payload:
            material.original_price_paise = _price_to_paise(
                payload["originalPrice"], "originalPrice"
            )
        if "badge" in payload:
            material.badge = str(payload["badge"]).strip()[:60]
        if "active" in payload:
            material.active = str(payload["active"]).lower() in ("true", "1")
        new_pdf = _save_pdf(material)
        if new_pdf:
            material.pdf_filename = new_pdf
    except ValueError as error:
        return jsonify({"error": str(error)}), 400
    db.session.commit()
    return jsonify({"item": serialize_material(material)})


@admin_api.delete("/materials/<slug>")
@admin_required
def archive_material(current_user, slug):
    material = Material.query.filter_by(
        slug=slug, kind="study_material"
    ).first()
    if material is None:
        return jsonify({"error": "Study material not found."}), 404
    material.active = False
    db.session.commit()
    return jsonify({"message": "Study material archived."})


@admin_api.patch("/users/<int:user_id>/role")
@admin_required
def update_user_role(current_user, user_id):
    payload = request.get_json()
    role = payload.get("role") if isinstance(payload, dict) else None
    if role not in ("user", "admin"):
        return jsonify({"error": "Role must be user or admin."}), 400
    user = db.session.get(User, user_id)
    if user is None:
        return jsonify({"error": "User not found."}), 404
    user.role = role
    db.session.commit()
    return jsonify({"user": serialize_user(user)})
