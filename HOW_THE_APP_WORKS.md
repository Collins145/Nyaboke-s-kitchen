# 🍲 Nyaboke's Kitchen — How the App Works

_A plain-language guide for anyone — no technical background needed._

---

## Table of Contents

1. [What is this app?](#1-what-is-this-app)
2. [The big picture](#2-the-big-picture)
3. [The two "brains" of the app](#3-the-two-brains-of-the-app)
4. [The guest experience — from first visit to checkout](#4-the-guest-experience)
5. [How M-PESA payment works — step by step](#5-how-mpesa-payment-works)
6. [Order tracking — what the customer sees](#6-order-tracking)
7. [The kitchen/admin side](#7-the-kitchenadmin-side)
8. [Extra features](#8-extra-features)
9. [Where everything lives (a map of the code)](#9-where-everything-lives)
10. [Quick glossary](#10-quick-glossary)

---

## 1. What is this app?

Nyaboke's Kitchen is an **online food ordering system** for a Kenyan restaurant.
It lets customers:

- Browse the menu with photos and prices
- Search for a specific dish
- Save favourite dishes to a **wishlist**
- Add meals to a **cart**
- Pay for the order with **M-PESA** (money goes straight to the restaurant's phone/Safaricom account — no cash, no card needed)
- **Track the order** in real time: _Received → Confirmed → Being Prepared → Ready for Pickup → Delivered_

Behind the scenes, the restaurant owner has a private **admin dashboard** to manage the menu, see every incoming order, update order status, view reports, and manage customer accounts and reviews.

---

## 2. The big picture

Think of the app as three parts talking to each other:

```
 ┌────────────────────┐        ┌────────────────────┐        ┌────────────────────┐
 │   THE CUSTOMER     │        │   THE RESTAURANT   │        │     SAFARICOM      │
 │                    │        │      "SERVER"      │        │      (M-PESA)      │
 │  Phone / laptop    │ ◄────► │  Keeps the menu,   │ ◄────► │  Handles the money │
 │  sees the website  │        │  cart, and orders  │        │  sends payment     │
 │                    │        │                    │        │  prompts & receipts│
 └────────────────────┘        └────────────────────┘        └────────────────────┘
```

- **The customer** only ever interacts with the **website** (the colourful pages).
- The website constantly **asks the server** for information — _"What's on the menu?"_, _"Is this user logged in?"_, _"What's the status of order #1234?"_
- When it's time to pay, the server **asks Safaricom** to send an M-PESA prompt to the customer's phone. Safaricom then **calls the server back** to say whether the payment succeeded.

---

## 3. The two "brains" of the app

| Part                      | What it is                                                                        | What it does                                                                                                                                              |
| ------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Frontend** (the "face") | Built with **React** — the technology that draws the website pages in the browser | Everything the customer sees and clicks: menu pages, cart, checkout, tracking                                                                             |
| **Backend** (the "brain") | Built with **Django** — a program running on a server                             | Stores all the data (menu, users, orders, payments) and answers the frontend's questions through an **API** — a private messenger channel between the two |

The frontend never touches the database directly. It always goes through the backend's API. That keeps the data safe and consistent.

The backend has two "departments":

1. **`foodordering`** — the restaurant department: users, menu, cart, orders, delivery addresses, tracking, reviews.
2. **`mpesa`** — the payments department: talks to Safaricom's **Daraja** payment platform.

---

## 4. The guest experience

### Step 1 — Arriving at the home page

The home page (`Home`) automatically asks the server for **9 random dishes** and displays them as beautiful cards with photos, names, and prices. The customer also sees a navigation bar with links to the full menu, search, cart, and wishlist.

### Step 2 — Browsing the menu

- **Full menu page** (`Food Menu`): shows every dish, organised for easy scanning.
- **Search** (`Search`): the customer types e.g. _"chicken"_; the server searches all dish names and returns matches instantly.
- **Dish detail** (`Food Detail`): tapping a card opens a page with the full description, price, photo, quantity options, and buttons to **add to cart** or **add to wishlist**.

### Step 3 — Registering / logging in

Before buying, the customer creates an account (**Register**) with first name, last name, email, phone number, and password — or logs in (**Login**) using either their **email or phone number** plus password.

> 💡 The app remembers who is logged in using a small note stored in the browser ("user ID" and "name"), so the customer doesn't have to log in again on every page.

### Step 4 — The cart

The **cart** is a running list: _"1 plate of Ugali + Sukuma, 2 cups of Chai"_.

- The customer can increase or decrease quantities.
- The app recalculates the **total** live as items change.
- The cart is saved on the server too, so it survives closing the browser.

### Step 5 — Checkout & delivery details

At the **Payment** page the customer:

1. Enters the **delivery address** (where the food should go).
2. Confirms the **phone number** that will receive the M-PESA prompt.
3. Reviews the final amount.

---

## 5. How M-PESA payment works

This is the most interesting part. Here's the whole journey of one order, in plain English:

```
CUSTOMER                RESTAURANT SERVER                    SAFARICOM (Daraja)
   │                            │                                   │
   │ 1. "Pay KSh 500"           │                                   │
   ├───────────────────────────►│                                   │
   │                            │ 2. Create the order, reserve      │
   │                            │    the items, note the payment    │
   │                            │    as "pending"                   │
   │                            │ 3. "Send a payment prompt to      │
   │                            │    this phone for KSh 500"        │
   │                            ├──────────────────────────────────►│
   │ 4. Phone buzzes:           │                                   │
   │  "Enter M-PESA PIN to pay  │                                   │
   │   KSh 500 to Nyaboke's     │                                   │
   │   Kitchen"                 │                                   │
   │ ◄──────────────────────────────────────────────────────────────┤
   │ 5. Enters PIN              │                                   │
   │───────────────────────────────────────────────────────────────►│
   │                            │ 6. Safaricom CALLS the server     │
   │                            │    back: "Payment succeeded,      │
   │                            │    receipt BKX3F9..."             │
   │                            │◄──────────────────────────────────┤
   │                            │ 7. Server marks the payment       │
   │                            │    "PAID" and activates the order │
   │ 8. Customer sees:          │                                   │
   │  "Payment confirmed!       │                                   │
   │   Receipt: BKX3F9..."      │                                   │
   │ ◄──────────────────────────┤                                   │
```

**What happens behind each step:**

1. **Checkout request** — The frontend tells the server: _"User #12 wants to pay for their cart, address is X, phone is 07XX…"_
2. **Order creation** — The server writes a permanent record: an **order number** (unique, so no two orders get confused), the delivery address, and each cart item is stamped with that order number and marked _"order placed"_.
3. **STK Push** — The server asks Safaricom (through its **Daraja** API) to pop the payment prompt on the customer's phone. This is called an _"STK Push"_. The server keeps a record of the transaction marked **pending**.
4. **The prompt** — Safaricom shows the amount, the payee, and asks for the PIN.
5. **PIN entry** — Money moves from the customer to the restaurant's M-PESA account.
6. **The callback** — Safaricom immediately notifies the server (a _callback URL_) with the result: success or failure, plus the **M-PESA receipt number** (e.g. `BKX3F9QW2A`) and the exact amount received.
7. **Recording the result** —
   - ✅ **Success:** transaction is marked _success_ with the receipt number; the order is confirmed and the customer is sent to the **payment success page**.
   - ❌ **Failure / timeout:** the reserved order items are **released back** into the cart (nothing is lost) and the customer is shown a payment-failed page where they can retry.
8. **Polling while waiting** — While the customer stares at the "waiting for payment…" screen, the frontend quietly asks the server every few seconds: _"Has Safaricom replied yet?"_ The moment the answer changes, the page updates automatically. No refreshing needed.

> 🔐 **Why this is safe:** The server — not the browser — is the only one that talks to Safaricom. The secret keys (consumer key, secret, passkey) never leave the server. The browser just asks _"did it work?"_ and receives a yes/no.

---

## 6. Order tracking

Every order walks through a fixed lifecycle, recorded in a **tracking table**:

```
Received ──► Confirmed ──► Being Prepared ──► Ready for Pickup ──► Delivered
   │
   └──► Cancelled (customer can cancel before preparation starts)
```

- The customer opens **Track Order** and enters the order number (or taps it from _My Orders_).
- The app shows a **timeline**: each stage with its date/time and a remark from the kitchen (e.g. _"Chef is preparing your order"_).
- Each status change is timestamped, so the customer always knows exactly when things happened.
- **My Orders** lists all the customer's past orders with their current status at a glance.

---

## 7. The kitchen/admin side

The admin area is a **separate, password-protected section** at `/admin-login`. Regular customers never see it.

Admin logs in with a staff username/password. The app checks with the server: _"Is this really an admin?"_ If yes, the admin pages unlock (a protected route guard keeps customers out even if they type the admin URL by hand).

### What the admin can do

| Area              | Pages                                                                              | What happens                                                                                                                  |
| ----------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Menu**          | Add / Edit / Manage Food, Add / Edit / Manage Category                             | Create dish categories (e.g. _Main Courses_, _Drinks_), add dishes with photos, prices, descriptions, and availability toggle |
| **Orders**        | All Orders, Confirmed, Not Confirmed, Being Prepared, Pickup, Delivered, Cancelled | Every order appears in the matching status list; the admin moves orders along the pipeline                                    |
| **Order details** | View Order, Search Orders                                                          | Open any order to see the dishes, quantities, address, payment status, and M-PESA receipt                                     |
| **Customers**     | Manage Users                                                                       | See registered customers and their details                                                                                    |
| **Reports**       | Order Report                                                                       | Summaries of orders over time — useful for business decisions                                                                 |
| **Reviews**       | Manage Reviews                                                                     | Approve or remove customer reviews shown on the site                                                                          |
| **Dashboard**     | Admin Dashboard                                                                    | The home screen: quick counts and shortcuts to everything above                                                               |

### A typical day for the admin

1. **Morning:** open the dashboard, see new orders that arrived overnight.
2. **Confirm** each order → customer's tracking timeline updates instantly.
3. Kitchen starts cooking → status moves to **Being Prepared**.
4. Food is packed → **Ready for Pickup**.
5. Rider delivers → **Delivered**. Done.

---

## 8. Extra features

- **Wishlist** — a personal "someday" list; dishes saved for later, separate from the cart.
- **Chatbot** — a small helper widget that can answer common questions.
- **Profile & password change** — customers can update their details and change their password.
- **Image handling** — dish photos are stored on the server and served to the website; there are migration scripts in the codebase that keep the Kenyan food photos consistent and professional-looking.
- **Reviews** — customers can leave feedback on dishes; the admin moderates them.

---

## 9. Where everything lives

```
Nyaboke's_kitchen/
│
├── frontend/                    ← THE FACE (what customers see)
│   ├── src/
│   │   ├── App.js               ← Master map: every page and its web address
│   │   ├── api.js               ← The single "phone line" to the server
│   │   ├── pages/               ← One file per screen (Home, Cart, Payment,
│   │   │                           TrackOrder, Admin pages, and so on)
│   │   ├── components/          ← Reusable pieces (Login form, Register,
│   │   │                           chatbot, admin sidebar, layout)
│   │   ├── context/             ← Shared state: CartContext (cart contents
│   │   │                           available on every page) and WishlistContext
│   │   └── styles/              ← The look & feel (colours, spacing, fonts)
│   └── .env                     ← Points the app at the right server
│
├── backend/                     ← THE BRAIN (data and money)
│   ├── foodordering/
│   │   ├── models.py            ← The "filing system": User, Category, Food,
│   │   │                          Cart, OrderAddress, FoodTracking, PaymentDetail…
│   │   ├── views.py             ← Every "question" the frontend can ask
│   │   ├── serializers.py       ← Translates database records into web-friendly data
│   │   └── migrations/          ← Menu/history updates (including photo upgrades)
│   ├── mpesa/
│   │   ├── views.py             ← Checkout, STK push, Safaricom callback, status check
│   │   └── daraja.py            ← The direct line to Safaricom's Daraja API
│   ├── backend/settings.py      ← Server configuration
│   ├── media/food_images/       ← All the dish photos
│   ├── .env                     ← Secret keys (M-PESA credentials, callback URL)
│   └── MPESA_SETUP.md           ← How to test a real M-PESA payment
│
└── HOW_THE_APP_WORKS.md         ← This document
```

---

## 10. Quick glossary

| Term                  | Plain meaning                                                  |
| --------------------- | -------------------------------------------------------------- |
| **Frontend**          | The part of the app drawn in the customer's browser            |
| **Backend / server**  | The computer that stores data and makes decisions              |
| **API**               | The messenger channel between frontend and backend             |
| **Cart**              | The running list of items the customer intends to buy          |
| **Wishlist**          | Saved items for future purchases                               |
| **STK Push**          | Safaricom's feature that pops a payment request on a phone     |
| **Daraja**            | Safaricom's official developers' platform the server talks to  |
| **Callback**          | Safaricom calling the server back to report the payment result |
| **Order number**      | A unique code (e.g. `ORD-2026-000123`) identifying one order   |
| **Receipt number**    | Safaricom's proof-of-payment code shown to both sides          |
| **Pending**           | Waiting — payment has been requested but not yet confirmed     |
| **Migration**         | A recorded update to the database structure                    |
| **Admin route guard** | A lock that keeps non-admins out of the kitchen dashboard      |

---

_Last updated: December 2026. Built with React (frontend), Django (backend), and Safaricom Daraja M-PESA (payments)._
