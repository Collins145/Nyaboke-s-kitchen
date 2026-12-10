"""Test the M-PESA STK push end to end against the running dev server.

Usage:
    python test_stk.py 07XXXXXXXX [amount]

Reads the Daraja credentials from the environment (same vars the server uses).
"""
import json
import os
import sys
import time
import urllib.request

BASE = os.environ.get("TEST_BASE_URL", "http://127.0.0.1:8000")


def main():
    phone = sys.argv[1] if len(sys.argv) > 1 else os.environ.get("TEST_PHONE", "")
    amount = sys.argv[2] if len(sys.argv) > 2 else "1"
    if not phone:
        print("Usage: python test_stk.py <phone 07XXXXXXXX> [amount]")
        return 2

    payload = json.dumps({
        "userID": None,
        "order_number": "TEST" + str(int(time.time())),
        "phone_number": phone,
        "amount": amount,
    }).encode()

    req = urllib.request.Request(
        f"{BASE}/api/mpesa/stk-push/",
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            result = json.loads(resp.read().decode())
    except urllib.error.HTTPError as e:
        print(f"Push failed ({e.code}): {e.read().decode()}")
        return 1

    print("STK push sent:", result)
    checkout_id = result.get("checkout_request_id")
    if not checkout_id:
        print("No checkout_request_id returned - aborting")
        return 1

    print("Waiting for you to enter your M-PESA PIN on the phone...")
    for _ in range(60):
        time.sleep(3)
        with urllib.request.urlopen(
            f"{BASE}/api/mpesa/status/{checkout_id}/", timeout=30
        ) as resp:
            status = json.loads(resp.read().decode())
        print("  status:", status["status"])
        if status["status"] in ("success", "failed", "cancelled"):
            print(json.dumps(status, indent=2))
            break
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
