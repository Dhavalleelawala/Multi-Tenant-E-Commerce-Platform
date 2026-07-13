# MultiCommerce — Multi-Tenant E-Commerce Platform (SaaS)

A comprehensive multi-tenant marketplace where **vendors** create storefronts, **customers** shop with Razorpay/COD, and **super admins** monitor the platform.

Full technical write-up: **[DOCUMENTATION.md](./DOCUMENTATION.md)**  
Developer flow & architecture: **[DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md)**  
Deploy frontend + API on Vercel: **[DEPLOYMENT.md](./DEPLOYMENT.md)**

---

## Overview

- Customers browse stores/products, manage cart & orders (login required to buy)
- Vendors manage store, catalog (variants + Cloudinary images), inventory, orders, payments
- Super Admins monitor users, sales, inventory, payments, and analytics charts

| Layer | Tech |
|-------|------|
| Frontend | React, Vite, Redux Toolkit, React Router, Recharts |
| Backend | Node.js, Express, MongoDB/Mongoose, Helmet, JWT, Bcrypt |
| Auth | JWT access + httpOnly refresh cookie + email OTP |
| Payments | Razorpay + COD |
| Media / Email | Cloudinary, Nodemailer |

**API:** `http://localhost:3000/api` · **App:** `http://localhost:5173` · **Health:** `http://localhost:3000/health`

**Production (Vercel):**  
- Frontend: https://multicommerce-web.vercel.app  
- Backend API: https://multicommerce-api.vercel.app/api  
- Health: https://multicommerce-api.vercel.app/health  

Env wiring (already set on Vercel):
- Frontend `VITE_API_URL=https://multicommerce-api.vercel.app/api`
- Backend `CLIENT_URL=https://multicommerce-web.vercel.app`

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for redeploy steps.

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
- Razorpay online pay or COD
- Orders, payments history, account hub

### Vendor (`/vendor`)
- Store setup, products + variants, inventory
- Orders / payments management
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
