# 🥬 FreshCart — Online Grocery Shopping

A responsive frontend online grocery store built with **HTML**, **CSS**, and **vanilla JavaScript**, featuring user authentication, separated market sections with pricing, cart and coupon support, and structured order format receipts stored in browser `localStorage`.

---

## Features

- **User Authentication (Login & Register)**
  - Register with Full Name, 10-digit Mobile Number, Email, Default Delivery Address, and Password.
  - Login using Email or Mobile Number and Password.
  - Header dynamically updates with the logged-in user's name, **Orders** shortcut, and **Logout** button.
  - Checkout prompts login/registration if signed out and pre-fills customer details once signed in.
- **Separated Market Sections & Pricing**
  - Products are organized into 6 market categories:
    - 🍎 Fresh Fruits Market
    - 🥕 Vegetables Market
    - 🥛 Dairy Market
    - 🌾 Rice & Grains Market
    - 🍿 Snacks Market
    - 🛒 Daily Essentials Market
  - Each market section displays its item count and price range, while cards show selling price, strikethrough MRP, unit, and live **In Cart** quantity badges.
  - Filter by category, search by product/category name, and sort by price (**Low to High** / **High to Low**).
- **Shopping Cart & Coupon Support**
  - Slide-over cart sidebar with quantity controls (`+` / `-`), item removal, and per-item line totals.
  - Apply coupon code **`FRESH20`** for **20% OFF** the subtotal.
  - Automatic delivery calculation (**FREE** on orders ₹499 and above after discount; **₹40** otherwise).
- **Checkout & Shopping Order Format Receipt**
  - Checkout modal includes a live **Order Items Summary**, delivery slot selection, and payment options (**Cash on Delivery**, **UPI Demo**, **Card Demo**).
  - Submitting an order generates a structured **Shopping Order Format / Invoice** modal with **Copy Order Format**, **Print Receipt**, and **View My Orders** actions.
- **Offline-Ready Local Images**
  - All hero, category, product, and fallback images are stored directly in the `shopping/` folder.

---

## Project Structure

```text
shopping/
├── index.html          # Page layout, auth, checkout, receipt, and order modals
├── style.css           # Responsive styling, market sections, modals, and print styles
├── srcipt.js           # Product catalog, auth, cart/coupons, and order format logic
├── README.md           # Project documentation
├── .gitignore          # Git ignore rules
├── hero-groceries.jpg  # Hero banner image
├── cat-fruits.jpg      # Category images
├── cat-vegetables.jpg
├── cat-dairy.jpg
├── cat-grains.jpg
├── cat-snacks.jpg
├── cat-essentials.jpg
├── apples.jpg          # Product images
├── bananas.jpg
├── oranges.jpg
├── tomatoes.jpg
├── carrots.jpg
├── broccoli.jpg
├── milk.jpg
├── butter.jpg
├── paneer.jpg
├── rice.jpg
├── wheat-flour.jpg
├── toor-dal.jpg
├── chips.jpg
├── almonds.jpg
├── cooking-oil.jpg
├── honey.jpg
└── fallback.svg        # Local fallback image
```

---

## How to Run

1. Open the `shopping` folder.
2. Double-click `index.html` (or serve the folder with any static server such as VS Code Live Server).
3. Browse market sections, add items to the cart, optionally apply `FRESH20`, register/login, and place an order to view or copy the formatted order receipt.

---

## Browser Storage (`localStorage`)

This frontend demo persists state locally in your browser using the following keys:

| Key | Purpose |
| --- | --- |
| `freshUsers` | Registered user accounts |
| `freshCurrentUser` | Active signed-in user session |
| `freshCart` | Current shopping cart items |
| `freshCoupon` | Active applied coupon code |
| `freshOrders` | Placed order history |

> **Note:** Since this is a frontend-only demo, passwords, UPI/Card inputs, and order records are stored locally in the browser and are not connected to a backend server or payment gateway.
