import smtplib
from email.message import EmailMessage

from flask import current_app


class MailConfigurationError(RuntimeError):
    pass


class MailDeliveryError(RuntimeError):
    pass


def send_contact_notification(name: str, email: str, message: str) -> str:
    """Send a contact inquiry email to the configured recipient and return the recipient."""
    config = current_app.config
    sender = str(config.get("SMTP_FROM_EMAIL") or config.get("SMTP_USERNAME") or "").strip()
    recipient = str(
        config.get("CONTACT_RECIPIENT") or "genaitechsolutions5@gmail.com"
    ).strip()
    required = (
        config.get("SMTP_HOST"),
        config.get("SMTP_USERNAME"),
        config.get("SMTP_PASSWORD"),
        sender,
        recipient,
    )
    if not all(required):
        raise MailConfigurationError("SMTP contact email is not configured.")

    email_message = EmailMessage()
    email_message["Subject"] = f"Question about a PDF from {name} ({email})"
    email_message["From"] = sender
    email_message["To"] = recipient
    email_message["Reply-To"] = email
    email_message.set_content(f"Name: {name}\nEmail: {email}\n\n{message}")

    port = int(config.get("SMTP_PORT", 587))
    try:
        if port == 465:
            with smtplib.SMTP_SSL(config["SMTP_HOST"], port, timeout=10) as smtp:
                smtp.login(config["SMTP_USERNAME"], config["SMTP_PASSWORD"])
                smtp.send_message(email_message)
        else:
            with smtplib.SMTP(config["SMTP_HOST"], port, timeout=10) as smtp:
                smtp.starttls()
                smtp.login(config["SMTP_USERNAME"], config["SMTP_PASSWORD"])
                smtp.send_message(email_message)
    except (smtplib.SMTPException, OSError) as error:
        raise MailDeliveryError("Could not deliver email via SMTP.") from error

    return recipient
