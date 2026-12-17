from .models import CartItem, Order, OrderItem, User


def serialize_user(user: User):
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "phoneNumber": user.phone_number,
        "role": user.role,
    }


def serialize_material(material):
    return {
        "id": material.slug,
        "kind": material.kind,
        "title": material.title,
        "subtitle": material.subtitle,
        "description": material.description,
        "price": (
            round(material.price_paise / 100, 2)
            if material.price_paise is not None
            else None
        ),
        "originalPrice": (
            round(material.original_price_paise / 100, 2)
            if material.original_price_paise is not None
            else None
        ),
        "rating": material.rating,
        "students": material.students,
        "badge": material.badge,
        "active": material.active,
        "hasPdf": bool(material.pdf_filename),
    }


def serialize_cart(items: list[CartItem]):
    lines = []
    total_paise = 0
    for item in items:
        line_total = item.material.price_paise * item.quantity
        total_paise += line_total
        lines.append(
            {
                "material": serialize_material(item.material),
                "quantity": item.quantity,
                "lineTotal": round(line_total / 100, 2),
            }
        )
    return {"items": lines, "total": round(total_paise / 100, 2)}


def serialize_order(order: Order):
    return {
        "id": order.id,
        "status": order.status,
        "buyerEmail": order.user.email,
        "total": round(order.total_paise / 100, 2),
        "razorpayOrderId": order.razorpay_order_id,
        "createdAt": order.created_at.isoformat(),
        "items": [
            {
                "title": item.title,
                "materialId": item.material.slug if item.material else None,
                "quantity": item.quantity,
                "unitPrice": round(item.unit_price_paise / 100, 2),
            }
            for item in order.items
        ],
    }
