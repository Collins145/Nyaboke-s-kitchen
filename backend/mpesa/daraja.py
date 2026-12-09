"""Safaricom Daraja API client - M-PESA Express (STK Push / Lipa na M-PESA Online)."""
import base64
import datetime
import json
import os
import urllib.request
import urllib.error

from django.conf import settings

# ---- Credentials (read from environment; set these in your .env / Render env vars) ----
CONSUMER_KEY = os.environ.get("MPESA_CONSUMER_KEY", "")
CONSUMER_SECRET = os.environ.get("MPESA_CONSUMER_SECRET", "")
SHORTCODE = os.environ.get("MPESA_SHORTCODE", "")            # Business/Store number from Daraja
PASSKEY = os.environ.get("MPESA_PASSKEY", "")               # Lipa na M-PESA Online passkey
CALLBACK_URL = os.environ.get("MPESA_CALLBACK_URL", "")     # public https URL to mpesa_callback

# Sandbox while testing; switch to 'production' when you go live.
MPESA_ENV = os.environ.get("MPESA_ENV", "sandbox")

BASE_URLS = {
    "sandbox": "https://sandbox.safaricom.co.ke",
    "production": "https://api.safaricom.co.ke",
}


class MpesaError(Exception):
    pass


def _get(name):
    if not name:
        raise MpesaError(
            "Missing M-PESA configuration. Set MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET, "
            "MPESA_SHORTCODE, MPESA_PASSKEY and MPESA_CALLBACK_URL in your environment."
        )
    return name


def _post(url, payload, token=None):
    body = json.dumps(payload).encode()
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, data=body, headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read().decode())
    except urllib.error.HTTPError as e:
        raise MpesaError(f"Daraja API error {e.code}: {e.read().decode()}")
    except (urllib.error.URLError, TimeoutError) as e:
        raise MpesaError(f"Could not connect to Daraja API: {e}") from e


def get_access_token():
    """OAuth token from Daraja (valid ~1 hour)."""
    key = _get(CONSUMER_KEY)
    secret = _get(CONSUMER_SECRET)
    auth = base64.b64encode(f"{key}:{secret}".encode()).decode()
    url = f"{BASE_URLS[MPESA_ENV]}/oauth/v1/generate?grant_type=client_credentials"
    req = urllib.request.Request(url, headers={"Authorization": f"Basic {auth}"})
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read().decode())["access_token"]
    except urllib.error.HTTPError as e:
        raise MpesaError(f"Could not get Daraja token ({e.code}): {e.read().decode()}")
    except (urllib.error.URLError, TimeoutError) as e:
        raise MpesaError(f"Could not connect to Daraja API: {e}") from e


def stk_query(checkout_request_id):
    """Ask Daraja what happened to an STK push (no callback URL needed)."""
    token = get_access_token()
    ts = _timestamp()
    password = base64.b64encode(f"{SHORTCODE}{PASSKEY}{ts}".encode()).decode()
    payload = {
        "BusinessShortCode": SHORTCODE,
        "Password": password,
        "Timestamp": ts,
        "CheckoutRequestID": checkout_request_id,
    }
    return _post(f"{BASE_URLS[MPESA_ENV]}/mpesa/stkpushquery/v1/query", payload, token)


def _timestamp():
    return datetime.datetime.now().strftime("%Y%m%d%H%M%S")


def stk_push(phone_number, amount, order_number, account_reference="Nyaboke's Kitchen", description="Food order payment"):
    """
    Send an STK push prompt to the customer's phone.

    phone_number: 07XXXXXXXX / 01XXXXXXXX / 2547XXXXXXXX / 2541XXXXXXXX
    amount: order total in KES
    Returns dict with merchant_request_id, checkout_request_id.
    """
    token = get_access_token()

    # Normalise to 2547XXXXXXXX / 2541XXXXXXXX
    phone = str(phone_number).strip().replace("+", "").replace(" ", "")
    if phone.startswith("0"):
        phone = "254" + phone[1:]
    elif phone.startswith("7") or phone.startswith("1"):
        phone = "254" + phone
    if not (phone.startswith("2547") or phone.startswith("2541")) or len(phone) != 12:
        raise MpesaError(f"Invalid phone number: {phone_number}")

    ts = _timestamp()
    password = base64.b64encode(f"{SHORTCODE}{PASSKEY}{ts}".encode()).decode()

    payload = {
        "BusinessShortCode": SHORTCODE,
        "Password": password,
        "Timestamp": ts,
        "TransactionType": "CustomerPayBillOnline",
        "Amount": int(amount),
        "PartyA": phone,
        "PartyB": SHORTCODE,
        "PhoneNumber": phone,
        "CallBackURL": _get(CALLBACK_URL),
        "AccountReference": account_reference[:12],
        "TransactionDesc": description[:30],
    }

    data = _post(f"{BASE_URLS[MPESA_ENV]}/mpesa/stkpush/v1/processrequest", payload, token)

    if data.get("ResponseCode") != "0":
        raise MpesaError(data.get("ResponseDescription", "STK push failed"))

    return {
        "merchant_request_id": data.get("MerchantRequestID"),
        "checkout_request_id": data.get("CheckoutRequestID"),
        "customer_message": data.get("CustomerMessage"),
    }
