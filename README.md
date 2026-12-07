# NOOK — furniture e-commerce (frontend only)

A playful, vibrant, tactile furniture store with role-based login. Everything is mocked in local data files; auth sessions, registered customers, the cart and orders all persist in `localStorage`. Built with Vite + React + TypeScript, React Router, Tailwind CSS v4, Framer Motion, GSAP + ScrollTrigger, Lenis, Lucide and Recharts.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173 — you'll land on the login page first.

## Deploy on Vercel (zero config)

1. Push this folder to a Git repository (GitHub, GitLab, Bitbucket).
2. Import the repo at https://vercel.com/new — Vercel auto-detects Vite.
3. Deploy. `vercel.json` already rewrites all routes to `index.html` for SPA routing.

## Demo credentials

**Admin** (separate login at `/admin/login`):

| Field    | Value          |
| -------- | -------------- |
| Email    | `admin@nook.com` |
| Password | `Admin@123`    |

**Customer** (seeded demo account, or register your own at `/register`):

| Field    | Value          |
| -------- | -------------- |
| Email    | `demo@nook.com`  |
| Password | `Demo@123`     |

These are demonstration credentials only — not production-secure. Passwords are hashed (SHA-256) before being stored in localStorage, but this is still frontend-only mock auth.

## Routes

**Customer** (login required — guests redirect to `/login`):
`/` home · `/shop` · `/product/:id` · `/cart` · `/checkout` · `/my-orders` · `/profile`

**Admin** (admin role required — customers redirect to `/`):
`/admin/login` · `/admin` (overview) · `/admin/orders` · `/admin/products` · `/admin/customers` · `/admin/analytics` · `/admin/shipping` · `/admin/returns`

The admin sidebar also switches between views without changing the URL.

## Structure

```
src/
  components/        shared UI + auth/ (ProtectedRoute, LogoutButton)
  pages/
    auth/            Login, Register, AdminLogin
    customer/        CartPage, MyOrders, Profile
    Admin.tsx        dashboard (KPIs, charts, live feed, orders, customers)
    Home/Shop/Product/Checkout.tsx
  data/              products, orders, content, auth (demo creds)
  store/             cart + auth contexts (localStorage persistence)
  hooks/  lib/       utilities (formatPrice → ₹, crypto hash)
```

## Notes

- localStorage auth is for demo purposes only — never use it for real user data.
- Placed orders save to `nook-orders` in localStorage and appear in My Orders.
- Registered customers appear in the admin Customers view.
