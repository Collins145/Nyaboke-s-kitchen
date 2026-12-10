# M-PESA STK Push — Sandbox tests and live prompts

The app supports M-PESA Express (STK Push). Sandbox requests are for API
simulation; they should not be expected to send a real payment prompt to a
customer's phone. Safaricom describes sandbox as a way to simulate API
integrations in the [Daraja developer portal](https://developer.safaricom.co.ke/).

To send a real STK prompt, the backend must use approved production Daraja
credentials and a publicly reachable callback URL. Keep all credentials
private; never commit them or share them in chat.

## 1. Django secret key

Set `DJANGO_SECRET_KEY` in your local environment or hosting service. Generate
a value locally with:

```
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Keep the generated value private and do not commit it. The app will not start
without this setting.

## 2. Daraja credentials

Add to a `.env` file in `backend/` (or your system environment variables):

```
MPESA_CONSUMER_KEY=...
MPESA_CONSUMER_SECRET=...
MPESA_SHORTCODE=...               # sandbox shortcode for simulation; production shortcode for live
MPESA_PASSKEY=...                 # matching Lipa na M-PESA Online passkey
MPESA_ENV=sandbox                 # use production only with approved live credentials
```

Use sandbox credentials to test request/response behavior with Daraja's
simulation tools. A real prompt requires `MPESA_ENV=production`, the production
consumer key/secret, a production shortcode and its matching passkey, and an
M-PESA Express service enabled for that shortcode.

## 3. A public URL for the callback (Safaricom can't reach localhost)

Run ngrok in one terminal:

```
ngrok http 8000
```

If ngrok asks for an authtoken, create a free account at ngrok.com, grab the
token from the dashboard, then run the command it shows, e.g.:

```
ngrok config add-authtoken <token>
```

Copy the HTTPS URL it gives you (e.g. `https://abc123.ngrok-free.app`) and set:

```
MPESA_CALLBACK_URL=https://abc123.ngrok-free.app/api/mpesa/callback/
```

in the same `.env`. Replace any placeholder callback URL with this real public
address. The callback endpoint must be reachable by Safaricom; update the
setting whenever a temporary ngrok URL changes.

## 4. Run everything

For browser checkout, keep `frontend/.env` pointed at the local backend:

```
REACT_APP_API_URL=http://127.0.0.1:8000
```

Register or log in using a user in the local database. A hosted account cannot
be used against the local cart/order database.

The local `.env` should also set `DJANGO_DEBUG=True` so Django serves the meal
photos from `backend/media/`. Keep this disabled in production.

Terminal 1 — Django dev server:

```
cd backend
python manage.py runserver
```

Terminal 2 — ngrok tunnel (keep it open):

```
ngrok http 8000
```

For sandbox testing, use the Daraja portal's API simulation tools. Running the
script below sends a sandbox request and polls its status; it does not guarantee
a prompt will arrive on a real phone:

```
python test_stk.py 07XXXXXXXX 1
```

For a live prompt, first set the approved production credentials and callback
URL above, then run the app with `MPESA_ENV=production`. A production STK Push
can request a real payment from the entered phone, so only test with the
account holder's knowledge and authorization.

## Live deployment (Render)

Later, in your Render service environment, set the same five variables with
`MPESA_ENV=production`, your production shortcode and passkey, and
`MPESA_CALLBACK_URL=https://<your-render-url>/api/mpesa/callback/`.
