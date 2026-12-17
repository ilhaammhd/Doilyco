# Doilyco — Mobile-First E-Commerce Platform

Official storefront for **doilyco**, featuring a Zepto-style super-app switcher between **doilyco home** (live Kitchen Utensils catalog) and **doilyco daily** (Coming Soon waitlist).

## Key Features

- **Zepto-Style Dual Store Switcher**: Instant top-bar switching between **doilyco home** and **doilyco daily** (`SOON`) using official brand logos and Midnight Navy (`#1D2A49`) + Champagne Sand (`#D8C7B3`) + Cream (`#F9F6EF`) palette.
- **Direct-to-WhatsApp Ordering (Zero Customer Login)**:
  - Customers browse freely without creating an account.
  - Tapping **Order on WhatsApp** from any Product Page, Variant Bottom Sheet, or Full-Screen Bag redirects directly to the store's WhatsApp number with the **product name, option, quantity, price, product page link, and product picture link**.
- **Transparent Delivery & COD Pricing**:
  - **FREE Delivery** on all orders (`UPI / Online Prepaid` = ₹0 extra).
  - **Cash on Delivery (COD)** option adds exact **+₹39** handling charge automatically.
- **Independent Split-Scroll Categories**: Left category rail and right 2/3-column product grid scroll independently for fast thumb-friendly browsing across 8 Kitchen Utensil departments.
- **Full-Screen Bag & Wishlist**: Dedicated `/bag` and `/wishlist` pages with persistent local storage.
- **Admin-Only Portal (`/admin`)**: Staff-only dashboard to configure the receiving WhatsApp business number, adjust inventory, and publish new products.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.
