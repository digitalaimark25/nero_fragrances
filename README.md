# Nero Fragrances — Luxury Egyptian Extrait de Parfum Storefront

Mobile-first e-commerce web application for **Nero Fragrances**, crafted with Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, Cloud Firestore, Vercel Blob (`@vercel/blob`), Telegram Bot order alerts, and Resend transactional confirmation emails.

## Features

- **Storefront (`/`)**:
  - Editable infinite announcement marquee (`✦ FAST SHIPPING ACROSS EGYPT • CASH ON DELIVERY • FREE SAMPLE WITH EVERY BOTTLE ✦`)
  - Editorial hero section with `SHOP ALL SCENTS` and `Order in 1-Click`
  - Scent Vibe horizontal filter bar (`All Scents`, `Warm & Spicy`, `Sweet Gourmand`, `Fresh & Tropical`, `Woody & Oud`)
  - Portrait product cards on Soft Travertine Sand (`#EFEAE2`) with signature marble-sphere-cap Nero flacon photography
  - Interactive Product Detail modal with animated Top / Heart / Base **Scent Pyramid**, `50ml` / `100ml` size selector, and sticky mobile action bar
  - **Discover Nero** interactive 3-scent 250 EGP Sample Set builder
  - 3-Step **Scent Finder Quiz** recommending the best Nero fragrance
  - Client reviews carousel + subtle dismissible live order toast
  - Frictionless 1-Page Checkout with Egyptian mobile (`01x`) validation, governorate shipping auto-calculation, COD / InstaPay / Vodafone Cash, promo codes, gift note toggle, Telegram alert, Resend HTML confirmation email, and Order Confirmation screen
- **Admin Dashboard (`/admin`)**:
  - Password/PIN login gate (`ADMIN_PASSWORD`)
  - **Orders Management**: Real-time Firestore stream, status tabs, slide-over order detail drawer, 1-click status updates, and 1-click **Courier CSV Export** (Bosta / Mylerz / Aramex format)
  - **Products & Inventory**: Full CRUD, direct **Vercel Blob** image uploads (`products/`), and 1-click **Seed Sample Products**
  - **Store Settings & Marketing**: Edit marquee banner text, governorate shipping fees, InstaPay/Vodafone Cash details, and promo codes

## Setup

1. Copy `.env.example` to `.env.local` and fill in your Firebase, Telegram, Resend, and `ADMIN_PASSWORD` credentials:
   ```bash
   cp .env.example .env.local
   ```
2. Install dependencies & run the development server:
   ```bash
   npm install
   npm run dev
   ```
3. Visit `http://localhost:3000` for the storefront and `http://localhost:3000/admin` for the Atelier Admin Dashboard.
   - Click **Seed Sample Products** inside `/admin` → **Products & Inventory** to populate `Cinnamon Rush`, `Inferno`, `Coconut Nero`, default settings, and promo codes (`NERO10`, `CAIRO100`) into Firestore.
