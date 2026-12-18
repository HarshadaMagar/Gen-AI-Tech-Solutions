import hashlib
import hmac
import json
from base64 import b64encode
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from flask import current_app


class PaymentConfigurationError(RuntimeError):
    pass


class PaymentProviderError(RuntimeError):
    pass


def create_razorpay_order(amount_paise: int, receipt: str):
    key_id = current_app.config["RAZORPAY_KEY_ID"]
    key_secret = current_app.config["RAZORPAY_KEY_SECRET"]

    current_app.logger.info
    (
    "Razorpay configuration: key_id_loaded=%s, secret_loaded=%s, key_prefix=%s",
    bool(key_id),
    bool(key_secret),
    key_id[:9] if key_id else "missing"
    )
    
    if not key_id or not key_secret:
        raise PaymentConfigurationError("Razorpay is not configured on the server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.")

    authorization = b64encode(f"{key_id}:{key_secret}".encode()).decode()
    payload = json.dumps(
        {"amount": amount_paise, "currency": "INR", "receipt": receipt}
    ).encode()
    request = Request(
        "https://api.razorpay.com/v1/orders",
        data=payload,
        headers={
            "Authorization": f"Basic {authorization}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urlopen(request, timeout=10) as response:
            result = json.loads(response.read())
    except HTTPError as error:
        try:
            response_body = error.read().decode("utf-8", errors="replace")
            provider_error = json.loads(response_body).get("error", {})
        except (AttributeError, UnicodeDecodeError, ValueError):
            provider_error = {}
        description = str(
            provider_error.get("description")
            or provider_error.get("reason")
            or f"HTTP {error.code}"
        ).strip()[:240]
        code = str(provider_error.get("code") or "unknown")[:80]
        field = str(provider_error.get("field") or "unknown")[:80]
        current_app.logger.warning(
            "Razorpay rejected order creation (HTTP %s, code=%s, field=%s): %s",
            error.code,
            code,
            field,
            description,
        )
        raise PaymentProviderError(
            f"Razorpay rejected the order (HTTP {error.code}, "
            f"code={code}, field={field}): {description}"
        ) from error
    except (URLError, TimeoutError) as error:
        current_app.logger.exception("Razorpay order creation failed")
        raise PaymentProviderError(
            "Could not connect to Razorpay. Check the server's internet connection."
        ) from error
    if not result.get("id") or result.get("amount") != amount_paise:
        raise PaymentProviderError("Razorpay returned an invalid order response.")
    return result


def verify_payment_signature(order_id: str, payment_id: str, signature: str):
    secret = current_app.config["RAZORPAY_KEY_SECRET"]
    if not secret:
        raise PaymentConfigurationError("Razorpay is not configured on the server.")
    message = f"{order_id}|{payment_id}".encode()
    expected = hmac.new(secret.encode(), message, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature)


def verify_webhook_signature(payload: bytes, signature: str):
    secret = current_app.config["RAZORPAY_WEBHOOK_SECRET"]
    if not secret:
        raise PaymentConfigurationError("Razorpay webhook secret is not configured.")
    expected = hmac.new(secret.encode(), payload, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature)
