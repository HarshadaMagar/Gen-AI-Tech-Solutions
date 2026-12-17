from flask import Blueprint, current_app, jsonify, request, send_from_directory
from flask_jwt_extended import get_jwt_identity, jwt_required

from ..extensions import db
from ..models import Material, Order, OrderItem, User
from ..serializers import serialize_material

materials_api = Blueprint("materials", __name__)


@materials_api.get("")
def list_materials():
    query = Material.query.filter_by(active=True, kind="study_material")
    search = request.args.get("q", "").strip()
    if search:
        pattern = f"%{search}%"
        query = query.filter(
            db.or_(
                Material.title.ilike(pattern),
                Material.subtitle.ilike(pattern),
                Material.description.ilike(pattern),
            )
        )
    return jsonify({"items": [serialize_material(item) for item in query.order_by(Material.id)]})


@materials_api.get("/<slug>")
def get_material(slug):
    material = Material.query.filter_by(
        slug=slug, active=True, kind="study_material"
    ).first()
    if material is None:
        return jsonify({"error": "Study material not found."}), 404
    return jsonify({"item": serialize_material(material)})


@materials_api.get("/<slug>/download")
@jwt_required()
def download_material(slug):
    material = Material.query.filter_by(slug=slug, active=True).first()
    if material is None:
        return jsonify({"error": "Study material not found."}), 404
    user = db.session.get(User, int(get_jwt_identity()))
    is_admin = user is not None and user.role == "admin"
    is_free_study_material = (
        material.kind == "study_material" and material.price_paise == 0
    )
    has_purchase = (
        db.session.query(OrderItem.id)
        .join(Order, Order.id == OrderItem.order_id)
        .filter(
            Order.user_id == user.id if user else False,
            Order.status == "paid",
            OrderItem.material_id == material.id,
        )
        .first()
        is not None
    )
    if not is_free_study_material and not is_admin and not has_purchase:
        return jsonify({"error": "A completed purchase is required to download this PDF."}), 403
    if not material.pdf_filename:
        return jsonify({"error": "The PDF has not been uploaded yet."}), 404
    return send_from_directory(
        current_app.config["UPLOAD_FOLDER"],
        material.pdf_filename,
        as_attachment=True,
        download_name=f"{material.slug}.pdf",
        mimetype="application/pdf",
    )
