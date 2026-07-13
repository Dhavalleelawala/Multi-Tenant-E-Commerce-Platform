# Deployment Guide — MultiCommerce on Vercel

Deploy **frontend** and **backend** as **two separate Vercel projects** (two URLs).

---

## 1. Prerequisites

- MongoDB Atlas connection string (Vercel cannot use `localhost` MongoDB)
- Cloudinary, Gmail app password, Razorpay test/live keys
- Vercel account linked to this GitHub repo

---

## 2. Backend project (API)

1. Vercel → **Add New Project** → import this repo  
2. **Root Directory:** `backend`  
3. Framework: Other / Express (auto)  
4. Build Command: leave empty (or default)  
5. Output: not required (serverless Express via `server.js` default export)

### Backend environment variables

| Name | Example |
|------|---------|
| `MONGODB_URL` | `mongodb+srv://...` |
| `JWT_TOKEN_SECRET` | long random |
| `JWT_REFRESH_SECRET` | long random |
| `CLIENT_URL` | `https://YOUR-FRONTEND.vercel.app` |
| `EMAIL_USER` / `EMAIL_PASS` | Gmail + app password |
| `CLOUDINARY_*` | Cloudinary credentials |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Razorpay keys |
| `ADMIN_SETUP_SECRET` | random secret for first admin |
| `NODE_ENV` | `production` |

After deploy, note the API URL, e.g. `https://multicommerce-api.vercel.app`

Checks:

- `https://YOUR-API.vercel.app/health`
- `https://YOUR-API.vercel.app/api/...`

---

## 3. Frontend project (UI)

1. Vercel → **Add New Project** → same repo  
2. **Root Directory:** `frontend`  
3. Framework: Vite  
4. Build: `npm run build` · Output: `dist`

### Frontend environment variables

| Name | Example |
|------|---------|
| `VITE_API_URL` | `https://YOUR-API.vercel.app/api` |

Redeploy frontend after setting `VITE_API_URL` (Vite bakes env at build time).

---

## 4. Wire URLs (order matters)

1. Deploy backend first → copy API URL  
2. Set frontend `VITE_API_URL` → deploy frontend → copy UI URL  
3. Set backend `CLIENT_URL` to the UI URL → **redeploy backend** (CORS + password-reset links)

Password reset emails use `CLIENT_URL`, so it must be the live frontend origin.

---

## 5. Cross-origin auth notes

- Access JWT is sent via `Authorization: Bearer` (works cross-origin).
- Refresh cookie uses `SameSite=None; Secure` on Vercel so it works across the two domains.
- CORS allows only `CLIENT_URL` (comma-separated list supported).

---

## 6. First Super Admin in production

1. Open `https://YOUR-FRONTEND.vercel.app/admin/setup`  
2. Use the same `ADMIN_SETUP_SECRET` set on the backend  
3. Then use `/admin/login`

---

## 7. CLI (optional)

```bash
# Backend
cd backend
npx vercel login
npx vercel --prod

# Frontend
cd frontend
npx vercel --prod
```

Set env vars in the Vercel dashboard (or `vercel env add`).

---

*See also: [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md), [DOCUMENTATION.md](./DOCUMENTATION.md)*
