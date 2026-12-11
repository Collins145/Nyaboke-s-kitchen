# Nyaboke's Kitchen

Nyaboke's Kitchen is a food-ordering web application built with React and Django
REST Framework. Customers can explore the menu, place and follow orders, while
staff manage menu items and orders through a protected admin area.

**Live demo:** No Nyaboke's Kitchen demo URL is currently configured.

## Customer Journey

Follow the customer experience from the landing page through order tracking.
These are full-width desktop screenshots; select any image to open its
full-resolution version.

### 1. Landing page

<a href="doc_shots/01_home.png"><img src="doc_shots/01_home.png" alt="Nyaboke's Kitchen landing page" width="100%"></a>

### 2. Create an account

<a href="doc_shots/02_register.png"><img src="doc_shots/02_register.png" alt="Customer registration page" width="100%"></a>

### 3. Sign in

<a href="doc_shots/03_login.png"><img src="doc_shots/03_login.png" alt="Customer login page" width="100%"></a>

### 4. Browse the menu

Filter the menu instantly by meal time — Breakfast, Lunch or Dinner — using the tabs below the banner:

<a href="doc_shots/05_menu.png"><img src="doc_shots/05_menu.png" alt="Food menu filtered by breakfast, lunch and dinner meal-type tabs" width="100%"></a>

### 5. Find a meal

<a href="doc_shots/06_search.png"><img src="doc_shots/06_search.png" alt="Search results for a meal" width="100%"></a>

### 6. View meal details

<a href="doc_shots/07_food_detail.png"><img src="doc_shots/07_food_detail.png" alt="Meal details and add-to-cart option" width="100%"></a>

### 7. Review the cart

<a href="doc_shots/08_cart.png"><img src="doc_shots/08_cart.png" alt="Customer shopping cart" width="100%"></a>

### 8. Checkout and payment

<a href="doc_shots/09_payment.png"><img src="doc_shots/09_payment.png" alt="Checkout page with delivery and payment options" width="100%"></a>

### 9. Track the order

<a href="doc_shots/10_track_order.png"><img src="doc_shots/10_track_order.png" alt="Order tracking page" width="100%"></a>

## Features

### Customers

- Register, sign in, recover a password by email, and manage a profile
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

### Password-reset email

In local development, reset emails are printed in the backend console. For a
deployed app, configure the SMTP environment variables `EMAIL_HOST`,
`EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, and `EMAIL_USE_TLS`,
then set `DEFAULT_FROM_EMAIL` and `PASSWORD_RESET_URL` to the public frontend
reset page (for example, `https://your-site.example/reset-password`). Keep mail
credentials private.
