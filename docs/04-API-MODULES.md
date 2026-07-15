# 04 — API Modules

Backend lives in `backend/`. Entry: `server.js` → mounts everything under **`/api`**.

---

## 1. Folder responsibilities

| Folder | Role |
|---|---|
| `configs/` | DB connect, env, Cloudinary, mail |
| `models/` | Mongoose schemas |
| `routers/` | HTTP route definitions |
| `controllers/` | Request handlers (business logic) |
| `middlewares/` | Auth, validation, uploads |
| `services/` | Email, Razorpay, invoice PDF, store helpers |
| `utils/` | Tokens, pricing, SKU, bulk import, Cloudinary upload |
| `scripts/` | One-off seeds (e.g. products) |

---

## 2. Request pipeline

```text
Client
  → CORS + helmet + json + cookies
  → ensureDb()   (connect Mongo, important on Vercel cold start)
  → /api/... router
       → authenticate? (JWT)
       → authorize(roles)?
       → multer? (files)
       → controller
       → JSON / PDF / file response
```

---

## 3. Middleware cheat-sheet

| Middleware | File | Job |
|---|---|---|
| `authenticate` | `authMiddleware.js` | Read Bearer JWT → `req.user = { id, role }` |
| `authorize(...roles)` | same | Role gate |
| `verifyAccessToken` | same | Change-password flows |
| `loginValidation` / forgot validators | `emailMiddleware.js` | express-validator |
| `upload` | `uploadMiddleware.js` | Product/banner/review images |
| `uploadSpreadsheet` | `uploadSpreadsheet.js` | CSV/XLSX bulk |

---

## 4. Route map (all prefixed with `/api`)

### Auth

| Method | Path | Who |
|---|---|---|
| POST | `/auth/register` | Customer signup |
| POST | `/auth/verify-email` | OTP verify |
| POST | `/auth/login` | Customer login |
| POST | `/auth/refresh` | Rotate access token |
| POST | `/auth/logout` | Clear refresh |
| POST | `/auth/forgotPassword` | Reset email |
| PATCH | `/auth/changePassword` | Logged-in change |
| PATCH | `/auth/resetPassword/:token` | Token reset |
| POST | `/vendor/auth/register\|login\|logout` | Vendor portal |
| POST | `/admin/auth/login\|logout\|create` | Admin portal |
| GET | `/admin/auth/status` \| `/admins` | Admin helpers |

### Domain APIs

| Mount | Key operations |
|---|---|
| `/store` | CRUD store; `GET /vendor/:vendorId` |
| `/product` | create, vendor list, CRUD, search/filter, bulk import/mark/delete, template |
| `/order` | create, pay, verify-payment, status, cancel/return, invoice PDF |
| `/address` | customer address book + default |
| `/category` | list/create/update |
| `/review` | product reviews + manage |
| `/banner` | public + manage CMS |
| `/coupon` | active list, validate, vendor/admin CRUD |
| `/chat` | MultiAssist support: customer bot, vendor inbox/replies |
| `/address` | customer shipping addresses |
| `/user` | admin user admin ops |
| `/dashboard` | `GET /stats` platform analytics |

Health: `GET /health` (connects DB on serverless).

---

## 5. Utility modules (why they exist)

| File | Purpose |
|---|---|
| `generateToken.js` | Access + refresh JWTs |
| `productPricing.js` | Safe server-side totals |
| `bulkProductImport.js` | Spreadsheet → products |
| `generateProductSku.js` | Unique SKUs |
| `uploadToCloudinary.js` | Buffer upload helper |
| `cookieOptions.js` | Secure cookie flags |

| Service | Purpose |
|---|---|
| `emailService.js` | OTP, receipts |
| `razorpayService.js` | Orders + verify |
| `invoicePdfService.js` | Tax invoice PDF |
| `storeService.js` | Shared store CRUD |

---

## 6. Environment (see `backend/.env.example`)

Mongo, JWT secrets/expiry, `CLIENT_URL`, Cloudinary, Razorpay, Email, `ADMIN_SETUP_SECRET`.
