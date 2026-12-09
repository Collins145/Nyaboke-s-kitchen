# M-PESA STK Push — How to run the first real test

Everything is built and migrated. To actually fire a prompt at your phone you
need to fill in values only you have access to. Three things:

## 1. Django secret key

Set `DJANGO_SECRET_KEY` in your local environment or hosting service. Generate
a value locally with:

```
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Keep the generated value private and do not commit it. The app will not start
without this setting.

## 2. Daraja credentials (from the "nyaboke" app on developer.safaricom.co.ke)

Add to a `.env` file in `backend/` (or your system environment variables):

```
MPESA_CONSUMER_KEY=...
MPESA_CONSUMER_SECRET=...
MPESA_SHORTCODE=174379            # sandbox test shortcode, or your live one
MPESA_PASSKEY=...                 # Lipa na M-PESA Online passkey
MPESA_ENV=sandbox
```

Get them from: Daraja dashboard → your app "nyaboke" → the sandbox credentials
block (consumer key/secret) and the "Lipa na M-PESA Online" section (passkey).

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

Copy the https URL it gives you (e.g. `https://abc123.ngrok-free.app`) and add:

```
MPESA_CALLBACK_URL=https://abc123.ngrok-free.app/api/mpesa/callback/
```

to the same `.env` — ngrok's URL changes each restart, so update this line each
time you restart the tunnel unless you have a paid static domain.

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

Terminal 3 — fire the test push at your phone:

```
python test_stk.py 07XXXXXXXX 1
```

Your phone should get an M-PESA prompt. Enter your PIN; the script polls and
prints `success` with the receipt number once Safaricom calls the callback.

## Live deployment (Render)

Later, in your Render service environment, set the same five variables with
`MPESA_ENV=production`, your production shortcode and passkey, and
`MPESA_CALLBACK_URL=https://<your-render-url>/api/mpesa/callback/`.
