# ZFARM — iOS-Style Mobile Web App (PWA)

An iOS-styled, offline-ready mobile web app for the Sri Lankan farm marketplace — built with zero external build dependencies, supporting **English, Sinhala (`සිංහල`), and Tamil (`தமிழ்`)** across all **25 districts**.

## Features

- **Market**: Browse 60+ produce items across 12 categories, filter by district/category/sort, wishlist, bulk wholesale pricing, seller profiles & WhatsApp contact.
- **Equipment**: Buy or rent 45+ farm machines with interactive date-range availability calendar, operator/delivery options, deposit breakdown & booking tracker.
- **Sell & List**: Multi-photo produce uploader (up to 10 photos with cover picker & compression), trilingual taxonomy (Category → Type → Item), live indicative fair-price check, drafts, equipment listing, Harvest Connect & Group Pool creation.
- **Cart & Checkout**: Multi-seller cart with live bulk discount detection, vehicle selector (motorbike → lorry), group transport (−30%), pickup/delivery & live order status timeline.
- **Smart Agriculture**: Crop Doctor AI assistant, Market Prices with 7-day SVG sparklines & source badges, 5-day district weather + island-wide advisories, Group Selling Pools, Shared Transport, Harvest Connect reservations, Bulk F2B negotiation, Farm Services & Guides.
- **Dashboards & Messaging**: Rich in-app chat with product/equipment cards & photos, notifications, plus Buyer / Seller / Equipment Owner / Transport Driver dashboards.
- **iOS UX & PWA**:
  - Frosted-glass (`backdrop-filter`) navigation bar, tab bar, sheets & composer with full safe-area inset support (`100dvh`, `env(safe-area-inset-*)`).
  - Large Title collapse on scroll, interactive swipe-from-left-edge back gesture, drag-down-to-dismiss bottom sheets with background depth scaling, native iOS Action Sheets for destructive confirmations, pull-to-refresh, search clear buttons & subtle tactile press feedback.
  - Appearance switcher (**Auto / Light / Dark**) with OLED dark mode and synced `theme-color`.
  - Automatic `localStorage` persistence across reloads (with **Reset demo data** in Settings).
  - Installable PWA (`manifest.webmanifest`, `sw.js`, Apple Touch Icon `180×180`, maskable icons & Home Screen shortcuts) with offline banner & low-data photo compression mode.

## Structure

```
index.html             # App shell & iOS / PWA metadata
manifest.webmanifest   # Web App Manifest & shortcuts
sw.js                  # Service Worker (offline caching)
css/ios.css            # iOS 18-style design system, dark mode & motion
icons/                 # App icons (SVG + 180/192/512/maskable PNGs)
js/
  data.js              # Districts, taxonomy, products, equipment, sample data
  i18n.js              # English / Sinhala / Tamil translations
  core.js              # State, persistence, theme, icons, gestures & sheets
  pages-buyer.js       # Market, search, product, cart, checkout, orders, equipment, chat
  pages-more.js        # Sell forms, smart agri, settings, dashboards, hub & OTP login
  app.js               # Bootstrap, SW registration, offline & install handlers
```

## Run Locally

Open `index.html` directly, or serve over HTTP for full PWA & Service Worker support:

```sh
npx serve .
```

Then open the URL on your phone or browser:
- **iPhone (Safari)**: Share → **Add to Home Screen**
- **Android / Desktop (Chrome/Edge)**: Tap **Install** in the app or browser address bar

> Note: Prices, weather forecasts, Crop Doctor analysis, OTP login, and payments are simulated prototype data until connected to live backend services.
