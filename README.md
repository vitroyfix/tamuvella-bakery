<p align="center">
  <img src="public/logo.svg" alt="Tamuvella Bakery Logo" width="180" />
</p>

<h1 align="center">Tamuvella Bakery</h1>

<p align="center">
  Neighborhood bakery &amp; fresh kitchen storefront — celebration cakes, cupcakes, warm cookies, flaky pastries, hearth breads, and homemade yogurt &amp; kitchen pantry favorites, with customer accounts, Crumb Rewards, and mobile-first checkout.
</p>

---

## Preview Screenshots

### Homepage & Live Oven Schedule
![Tamuvella Bakery Homepage](screenshots/01-homepage-hero.png)

### Daily Bakehouse Menu
![Tamuvella Bakery Daily Menu](screenshots/02-daily-menu.png)

### Customer Sign In & Registration
![Tamuvella Bakery Login Modal](screenshots/03-login-modal.png)

### Pickup & Delivery Checkout
![Tamuvella Bakery Checkout Flow](screenshots/04-checkout-flow.png)

### Order Confirmation Receipt
![Tamuvella Bakery Order Confirmation](screenshots/05-order-confirmation.png)

### Mobile Storefront & Full-Fit Mobile Checkout
<p>
  <img src="screenshots/06-mobile-view.png" alt="Tamuvella Bakery Mobile Storefront" width="300" />
  <img src="screenshots/07-mobile-checkout.png" alt="Tamuvella Bakery Mobile Checkout" width="300" />
</p>

---

## Features

- **Brand-First Artisan Design**: Built directly around the Tamuvella Bakery palette — warm buttercream (`#FEF7E6`), caramelized croissant amber (`#D96903`), and roasted espresso (`#562107`) — paired with `Fraunces` display serif and `DM Sans` typography.
- **Full Bakery, Juices & Kitchen Catalog (26 items)**: Browse **Cakes**, **Cupcakes**, **Cookies**, **Fresh Juices & Drinks** (cold-pressed mango-passion, hibiscus-ginger-mint, orange-carrot), **Yogurt & Kitchen** (honey-berry yogurt, dairy-free coconut chia yogurt, drinking yogurt, cultured butter, jam & granola), **Savory Bakes & Pies** (chicken mushroom hand pies, spinach feta quiche, rosemary focaccia), **Donuts & Muffins**, **Croissants & Pastries**, and **Breads & Loaves**.
- **Allergen Filters & Kitchen Prep Checklist**: Filter the menu by **Nut-free**, **Peanut-free**, **Dairy-free**, **Gluten-free**, **Egg-free**, and **Soy-free**, view allergen badges on every card, and flag allergies + packing requests (slice loaves/cakes, no ice in juices, separate hot pies from cold drinks, napkins/cutlery) right in checkout.
- **Order-First Mobile Experience & Full-Fit Mobile Checkout**: On phones, shoppers land straight on swipeable categories, allergen filters, search, and a 2-column product grid, with a full-screen edge-to-edge mobile checkout sheet and sticky bottom Place Order bar.
- **Bespoke Bakery & Kitchen Photography**: 15 custom editorial photos bundled locally in `public/images/`.
- **Customer Login & Account Hub**:
  - Sign in, register a new account (with SHA-256 salted password hashing via Web Crypto API), or try the built-in demo account:
    - **Email:** `amara@tamuvella.com`
    - **Password:** `tamuvella123`
  - Earn **Crumb Rewards** points on every order (50 welcome points on sign-up), edit saved delivery details, view Order History, and reorder past boxes in one click.
- **Pastry Box Cart & Full Checkout**:
  - Slide-over cart drawer with free neighborhood delivery progress bar ($35+ threshold).
  - Choose **Bakehouse Pickup** (timed warm-oven pull windows) or **Local Courier Delivery**.
  - Apply promo codes (`WARM15` for 15% off, `FIRSTBAKE` for $5 off, `TAMU10` for 10% off), add a handwritten box note, add a bakers' tip, and pay via Card, M-Pesa, or Express Pay (sandbox demo mode).
  - Generates an itemized **Order Confirmation Receipt** (`TMV-xxxx`) and saves it directly to the user's Order History.

## Getting Started

```bash
# Install dependencies (npm or bun)
npm install

# Start development server
npm run dev

# Type-check and build for production
npm run build
```

## Tech Stack

- **React 19 + TypeScript + Vite 6**
- **Lucide React** for crisp bakehouse iconography
- **Custom CSS Design System** (`src/styles/theme.css`) honoring WCAG contrast and `prefers-reduced-motion`
- **Local Persistence** (`src/services/auth.ts`, `src/services/orders.ts`) using Web Crypto + `localStorage` so the entire login, cart, rewards, and checkout flow runs out of the box with zero backend setup.
