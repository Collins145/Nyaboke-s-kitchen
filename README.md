# Nyaboke's Kitchen

Nyaboke's Kitchen is a food-ordering web application built with React and Django
REST Framework. Customers can explore the menu, place and follow orders, while
staff manage menu items and orders through a protected admin area.

**Live demo:** No Nyaboke's Kitchen demo URL is currently configured.

## Screenshots

### Homepage

![Nyaboke's Kitchen homepage](screenshot/nyaboke-home.png)

### How ordering works

![The three ordering steps](screenshot/nyaboke-ordering.png)

### Cart and checkout

![Empty shopping cart](cart_page.png)

![Checkout and payment options](payment_page.png)

## Features

### Customers

- Register, sign in, and manage a profile
- Browse, search, and view food items
- Add items to a cart and wishlist
- Place orders and review order history
- Track order status and view order details
- Choose a checkout payment option, including M-PESA
- Contact the kitchen and submit food reviews

### Administration

- Sign in using a Django session protected by an HttpOnly cookie
- Manage food items, categories, users, and reviews
- Review orders, update their status, and view reports

## Technology

- Frontend: React, React Router, Axios
- Backend: Django, Django REST Framework
- Database: SQLite for local development
- Payments: Safaricom Daraja M-PESA integration

## Run locally (Windows PowerShell)

### 1. Start the backend

```powershell
Set-Location backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Set `DJANGO_SECRET_KEY` to the generated value in this PowerShell session:

```powershell
$env:DJANGO_SECRET_KEY = "<paste-generated-value>"
```

Keep the value private. Then run:

```powershell
$env:DJANGO_DEBUG = "true"
python manage.py migrate
python manage.py runserver
```

To create an administrator, open another backend terminal, set the same
`DJANGO_SECRET_KEY`, activate the virtual environment, then run
`python manage.py createsuperuser`.

### 2. Start the frontend

In a second terminal:

```powershell
Set-Location frontend
$env:REACT_APP_API_URL = "http://127.0.0.1:8000"
npm install
npm start
```

The development frontend is available at `http://localhost:3000`. Keep
`DJANGO_SECRET_KEY` private; it is required by the backend and must not be
committed. For M-PESA credentials and callback setup, see
[backend/MPESA_SETUP.md](backend/MPESA_SETUP.md).
