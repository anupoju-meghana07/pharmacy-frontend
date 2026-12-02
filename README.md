# PharmaCare Frontend — Storefront & Admin Portal

React 19 + Vite single-page application powering the **PharmaCare Customer Storefront** and **Enterprise Pharmacy Admin Panel**, styled exclusively with **pure plain CSS** ([index.css](./src/index.css) and [admin.css](./src/styles/admin.css)).

- **Frontend Repository**: [anupoju-meghana07/pharmacy-frontend](https://github.com/anupoju-meghana07/pharmacy-frontend)
- **Backend API Repository**: [anupoju-meghana07/pharmacy-backend](https://github.com/anupoju-meghana07/pharmacy-backend)

---

## Tech Stack
- **React 19** + **React Router DOM v7**
- **Redux Toolkit** (`cartSlice`, `favoritesSlice`, `wishlistSlice`)
- **Pure Plain CSS** (`src/index.css` storefront + `src/styles/admin.css` enterprise admin UI, zero CSS frameworks)
- **Recharts** (14-day sales trend, procurement spend, payment breakdown, movement velocity)
- **Lucide React** icons + **React Toastify** notifications
- **Axios** HTTP client with JWT Bearer interceptor (`src/services/api.js`)

---

## Routes Overview

### Customer Storefront
| Route | Access | Description |
| :--- | :--- | :--- |
| `/` | Public | Storefront landing page, departments, trending medicines, promo banner (`PHARMA20`) |
| `/medicines` | Public | Searchable, filterable medicine catalog with live stock indicators |
| `/medicines/:id` | Public | Detailed dosage notes, pricing (`₹`), Add to Cart / Wishlist / Favorites |
| `/cart` | Public | Quantity controls, live totals, promo notice, checkout trigger |
| `/favorites`, `/wishlist` | Public / Synced | Local guest storage synced automatically to MySQL when logged in |
| `/checkout` | Authenticated | Delivery form, payment selection, atomic FEFO order placement |
| `/orders`, `/order-success/:orderId` | Authenticated | Customer order history, line-item details, and printable invoice receipt |
| `/login`, `/register`, `/logout` | Public | Customer login/signup (plus 1-click Demo Customer fill) & clean session reset |

### Exclusive Admin Panel (`/admin/*`)
Accessible strictly to `anupojumeghana07@gmail.com` (`ProtectedRoute adminOnly={true}`):
- `/admin` — Operations KPI dashboard, 14-day revenue area chart, urgent alerts widget
- `/admin/sales` — POS billing terminal (Auto-FEFO / batch selector) + sales history & printable receipts
- `/admin/medicines` — Formulary management, unit prices, reorder thresholds, categories
- `/admin/batches` — Lot-level stock progress, expiry tracking, cost/selling prices
- `/admin/purchases` — Multi-line purchase orders + stock inflow audit ledger
- `/admin/suppliers` — Vendor directory & spend performance analytics
- `/admin/alerts/expiry` — Configurable shelf-life scanner (`30/60/90/180/365` days) & quarantine resolution
- `/admin/alerts/low-stock` — Deficit shortages table & resolved alert audit ledger
- `/admin/reports` — Sales/purchase analytics, valuation breakdown, velocity charts, CSV exports
- `/admin/users` — Registered customer & admin accounts directory

---

## Local Development

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

- Uses `VITE_API_URL=` (empty) locally so [vite.config.js](./vite.config.js) proxies `/api` and `/db-health` to `http://127.0.0.1:8000` (works on both `localhost:5173` and LAN IPs without CORS/network errors).
- Lint & production build:
  ```powershell
  npm run lint
  npm run build
  ```

---

## Free Vercel Deployment

1. Import **`anupoju-meghana07/pharmacy-frontend`** in [Vercel](https://vercel.com) ([vercel.json](./vercel.json) handles React Router SPA rewrites).
2. Add Environment Variable:
   - `VITE_API_URL` = `https://<your-render-backend>.onrender.com`
3. Deploy and add your `.vercel.app` URL to `CORS_ORIGINS` on the Render backend service.
