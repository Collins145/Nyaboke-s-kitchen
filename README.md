# 🍽️ Parampara & Palms – Food Ordering System

A full-stack **Food Ordering Web Application** built with **React.js** and **Django REST Framework**. The application allows users to browse menu items, add products to a cart, place orders, choose payment options, track order status, and download invoices. It also includes an **admin dashboard** for managing food items and customer orders.

🔗 **Live Demo:** https://parampara-and-palms-1.onrender.com

---

## 📌 Features

### 👤 Customer Features
- User registration and login
- Browse food categories and menu items
- Search and filter food items
- Add/remove items from the cart
- Place orders
- Choose payment options
- Track order status
- Download invoices

### 🛠️ Admin Features
- Add, update, and delete food items
- Manage categories
- View and manage customer orders
- Update order status

---
## 📸 Preview

### 🔴 Home Page
![Home Page](screenshot/home.png)

### 🔴Menu Page
![Menu Page](screenshot/menu.png)

### 🔴 Cart Page
![Cart Page](screenshot/cart.png)

### 🔴 Order Tracking
![Order Tracking](screenshot/order-tracking.png)

### 🔴 Admin Dashboard
![Admin Dashboard](screenshot/admin-dashboard.png)

---
## 🛠️ Tech Stack

### Frontend
- React.js
- React Router
- Axios
- Bootstrap / CSS

### Backend
- Django
- Django REST Framework
- SQLite

### Deployment
- Render

---

## 📂 Project Structure

```text
Parampara_and_Palms/
│
├── frontend/                 # React.js frontend
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/                  # Django backend
│   ├── food_ordering/
│   ├── manage.py
│   └── requirements.txt
│
└── README.md


```

## Admin access

The admin UI uses an HttpOnly Django session cookie and does not persist the admin
username or password in browser storage. Dashboard APIs require an active
superuser account.

To create the first local admin account in PowerShell:

```powershell
Set-Location backend
$env:DJANGO_DEBUG = "true"
python manage.py migrate
python manage.py createsuperuser --username Collince
```

Enter the password when Django prompts. When running the frontend locally on
`localhost`, admin API calls use the local Django server at
`http://localhost:8000`. Keep `DJANGO_DEBUG=true` set in the PowerShell session
used to run the local backend.

For deployment, set `DJANGO_DEBUG=False`, and set `CORS_ALLOWED_ORIGINS` and
`CSRF_TRUSTED_ORIGINS` to the frontend origin(s). Create the superuser with the
deployed backend's management command. If the frontend and API are on different
sites, set `SESSION_COOKIE_SAMESITE=None` (HTTPS is required for secure cookies).
