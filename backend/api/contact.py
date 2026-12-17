import re

from flask import Blueprint, current_app, jsonify, request
from werkzeug.exceptions import ServiceUnavailable

from ..extensions import db
from ..models import ContactMessage
from ..services.mailer import (
    MailConfigurationError,
    MailDeliveryError,
    send_contact_notification,
)

contact_api = Blueprint("contact", __name__)
EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


@contact_api.post("")
def submit_contact():
    payload = request.get_json()
    if not isinstance(payload, dict):
        return jsonify({"error": "A JSON request body is required."}), 400
    name = str(payload.get("name", "")).strip()
    email = str(payload.get("email", "")).strip().lower()
    message = str(payload.get("message", "")).strip()
    if not name or len(name) > 120:
        return jsonify({"error": "Enter a name between 1 and 120 characters."}), 400
    if not EMAIL_PATTERN.fullmatch(email) or len(email) > 254:
        return jsonify({"error": "Enter a valid email address."}), 400
    if not message or len(message) > 5000:
        return jsonify({"error": "Message must be between 1 and 5000 characters."}), 400

    contact = ContactMessage(name=name, email=email, message=message)
    db.session.add(contact)
    db.session.commit()
    try:
        recipient = send_contact_notification(name, email, message)
    except MailConfigurationError as error:
        current_app.logger.error("Contact message %s saved, but SMTP is unavailable.", contact.id)
        raise ServiceUnavailable(
            "Your message was saved, but email notifications are not configured."
        ) from error
    except MailDeliveryError as error:
        current_app.logger.exception("Contact message %s saved, but SMTP delivery failed.", contact.id)
        raise ServiceUnavailable(
            "Your message was saved, but the email could not be sent right now."
        ) from error
    return jsonify(
        {
            "message": f"Your message has been sent to {recipient}.",
            "recipient": recipient,
        }
    ), 201
