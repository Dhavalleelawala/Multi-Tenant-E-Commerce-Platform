# MultiCommerce — Multi-Tenant E-Commerce Platform (SaaS)

**MultiCommerce** is a full-stack multi-tenant marketplace SaaS. Vendors create and run their own storefronts, customers browse and checkout with Razorpay or COD, and Super Admins oversee users, sales, inventory, and platform analytics—all from one product.

---

## Live Demo

| | URL |
|---|-----|
| **Web App** | https://multicommerce-web.vercel.app |
| **API** | https://multicommerce-api.vercel.app/api |
| **Health** | https://multicommerce-api.vercel.app/health |

**Try it**
- Shop: [/customer](https://multicommerce-web.vercel.app/customer)
- Customer login: [/login](https://multicommerce-web.vercel.app/login)
- Vendor portal: [/vendor/login](https://multicommerce-web.vercel.app/vendor/login)
- Admin portal: [/admin/login](https://multicommerce-web.vercel.app/admin/login)

---

## Documentation

| Document | Description |
|----------|-------------|
| **[docs/README.md](./docs/README.md)** | Documentation index (start here) |
| **[06 — User Guidelines](./docs/06-USER-GUIDELINES.md)** | How-to guides for all roles |
| [07 — Faster on free Vercel](./docs/07-PERFORMANCE-VERCEL.md) | Speed up loading & API cold starts |
| [08 — Team 5-week plan](./docs/08-TEAM-5WEEK-PLAN.md) | 5-person × 5-week map & completion checklist |
| [Customer guide](./docs/user-guides/CUSTOMER.md) | Shop, cart, checkout, orders |
| [Vendor guide](./docs/user-guides/VENDOR.md) | Store, catalog, fulfillment |
| [Admin guide](./docs/user-guides/ADMIN.md) | Platform operations |
| [01 — System Design](./docs/01-SYSTEM-DESIGN.md) | Architecture, roles, tenancy, security |
| [02 — Project Flow](./docs/02-PROJECT-FLOW.md) | Auth, cart, checkout, payments, invoice |
| [03 — Database Modules](./docs/03-DATABASE-MODULES.md) | MongoDB collections, fields, ER diagram |
| [04 — API Modules](./docs/04-API-MODULES.md) | Backend folders, routes, middleware |
| [05 — Frontend Architecture](./docs/05-FRONTEND-ARCHITECTURE.md) | React structure, Redux, layouts |
| [DOCUMENTATION.md](./DOCUMENTATION.md) | Full project feature & API reference |
| [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md) | Local setup & where to edit |
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Vercel / production deploy |
| [CI/CD](./.github/CI_CD.md) | GitHub Actions pipeline |

---
## Description

MultiCommerce solves local / multi-vendor retail online presence without each seller building a separate site:

- **Customers** browse public catalogs, manage cart & wishlist, place orders (Razorpay online or Cash on Delivery), and track orders/payments after login.
- **Vendors** register via a dedicated portal, set up one store, upload products (Cloudinary images, variants, auto SKU), manage inventory, fulfill orders, and view sales analytics.
- **Super Admins** use a separate admin portal for dashboard charts, user activation, stores/products/orders/payments oversight, and platform settings.

Built with React + Vite + Redux on the frontend and Node.js + Express + MongoDB on the backend. Auth uses JWT + httpOnly refresh cookies, email OTP, and portal-aware forgot/reset/change password.

---

## Overview

- Customers browse stores/products, manage cart & orders (login required to buy)
- Vendors manage store, catalog (variants + Cloudinary images), inventory, orders, payments
- Super Admins monitor users, sales, inventory, payments, and analytics charts

| Layer | Tech |
|-------|------|
| Frontend | React, Vite, Redux Toolkit, React Router, Recharts, **Tailwind CSS** |
| Backend | Node.js, Express, MongoDB/Mongoose, Helmet, JWT, Bcrypt |
| Auth | JWT access + httpOnly refresh cookie + email OTP |
| Payments | Razorpay + COD |
| Media / Email | Cloudinary, Nodemailer |

**Local:** API `http://localhost:3000/api` · App `http://localhost:5173` · Health `http://localhost:3000/health`

**Production env (Vercel):**
- Frontend `VITE_API_URL=https://multicommerce-api.vercel.app/api`
- Backend `CLIENT_URL=https://multicommerce-web.vercel.app`
- Backend JWT (optional overrides; defaults are long-lived): `JWT_ACCESS_EXPIRES=1h`, `JWT_REFRESH_EXPIRES=30d`

---

## Core Features

### Authentication
- Customer register/login: `/register`, `/login` + OTP
- **Vendor portal**: `/vendor/register`, `/vendor/login`, API `/api/vendor/auth`
- **Admin portal**: `/admin/login`, `/admin/setup`, API `/api/admin/auth`
- JWT refresh/logout, forgot/reset/change password (customer, vendor, admin portals)
- Flipkart-style shop auth UI for customers

See [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md) for portal URLs and auth flow diagrams.

### Customer (`/customer`)
- Public product browsing; cart/checkout after login
- Coupons at checkout; shipping fees from store settings
- Razorpay online pay or COD
- Orders, payments history, account hub (reviews, order updates, device wishlist)

### Vendor (`/vendor`)
- Store setup, products + variants, inventory
- Coupons, orders / payments management
- Analytics charts (revenue & status)

### Admin (`/admin`)
- Dashboard stats + 7-day Recharts trends
- Users, stores, products, orders, inventory, sales, customers, payments, reports, settings

---

## Quick Start

```bash
# Backend
cd backend
cp .env.example .env   # MongoDB, JWT, Email, Cloudinary, Razorpay
npm install
npm run dev            # :3000
# Dev-only seeding (blocked on Vercel/production unless ALLOW_SEED=1):
# npm run seed:demo
# npm run seed:catalog
# npm test             # unit + API smoke (needs MongoDB)

# Frontend
cd frontend
cp .env.example .env   # VITE_API_URL=http://localhost:3000/api
npm install
npm run dev            # :5173
```

### Demo
1. Vendor register → OTP → store → products  
2. Guest browses products → customer login → checkout  
3. Vendor fulfills order  
4. Super Admin opens analytics dashboard  

---

## API Snapshot

| Area | Base |
|------|------|
| Auth | `/api/auth` |
| Users | `/api/user` |
| Stores | `/api/store` |
| Products | `/api/product` |
| Orders + Razorpay | `/api/order` |
| Dashboard | `/api/dashboard` |
| Categories | `/api/category` |

See [DOCUMENTATION.md](./DOCUMENTATION.md) for full endpoint tables, security, deployment, and timeline mapping.

---

## Order Status Flow

```
Pending → Confirmed → Processing → Shipped → Delivered
   ↓           ↓                        ↓
Cancelled   Cancelled                Returned
```

---

*Multi-Tenant E-Commerce Platform — MultiCommerce*  
Live: [multicommerce-web.vercel.app](https://multicommerce-web.vercel.app)
