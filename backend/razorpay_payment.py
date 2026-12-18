import os
from pathlib import Path

import razorpay
from dotenv import load_dotenv

# Load .env from the backend folder
env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(env_path)

KEY_ID = os.getenv("RAZORPAY_KEY_ID")
KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET")

print("Razorpay Key ID loaded:", bool(KEY_ID))
print("Razorpay Secret loaded:", bool(KEY_SECRET))

if not KEY_ID or not KEY_SECRET:
    raise RuntimeError("Razorpay credentials are missing.")

client = razorpay.Client(
    auth=(KEY_ID, KEY_SECRET)
)

def create_razorpay_order(amount):
    return client.order.create({
        "amount": int(amount),
        "currency": "INR",
        "receipt": "receipt_001"
    })

def verify_razorpay_payment(payment_data):
    return client.utility.verify_payment_signature(payment_data)
