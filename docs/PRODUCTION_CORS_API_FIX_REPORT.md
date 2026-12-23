# Shri Industries — Production CORS & API Integration Fix Report

## 1. Root Causes Identified
1. **CORS Origin Allowlist & Preflight Handling (`server/src/app.js`):**
   - `allowedOrigins` previously relied solely on `process.env.CLIENT_URL || 'http://localhost:5173'`. If `CLIENT_URL` on Render was unset or did not contain both the production and preview Vercel origins, Express rejected requests with `Not allowed by CORS` (returning a 500 response without `Access-Control-Allow-Origin`).
   - Explicit `methods`, `allowedHeaders`, `optionsSuccessStatus: 204`, and `app.options('*', cors(corsOptions))` preflight handling were not explicitly configured.
2. **Cross-Origin Cookie `SameSite` Attribute (`server/src/utils/jwt.js`):**
   - `getCookieOptions()` previously defaulted `sameSite` to `'lax'` even when `NODE_ENV === 'production'`.
   - Because the Vercel frontend (`*.vercel.app`) and Render backend (`*.onrender.com`) are cross-site origins, browsers block `SameSite=Lax` cookies on cross-origin XHR/fetch requests. Production cross-origin cookie authentication requires `SameSite=None; Secure; HttpOnly`.
3. **Frontend API URL (`client/src/services/api.js`):**
   - Backend mounts all routes under `/api/v1` (e.g., `/api/v1/auth/login`, `/api/v1/auth/me`, `/api/v1/content`).
   - `VITE_API_URL` on Vercel must be set to `https://shri-industries-t1rl.onrender.com/api/v1` (without trailing slash). Added trailing-slash normalization in `api.js`.

## 2. Files Modified
- `server/src/app.js`:
  - Added explicit `DEFAULT_ALLOWED_ORIGINS` (`https://shriindustries-client.vercel.app`, `https://shri-industries-client-git-main-pallavxs-projects.vercel.app`, and `http://localhost:5173` when `NODE_ENV !== 'production'`), merged with comma-separated `process.env.CLIENT_URL`.
  - Configured `corsOptions` with `credentials: true`, `methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']`, `allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']`, `optionsSuccessStatus: 204`, and `app.options('*', cors(corsOptions))` before all API routes.
- `server/src/utils/jwt.js`:
  - Updated `getCookieOptions()` so `sameSite` defaults to `'none'` when `NODE_ENV === 'production'` (with `httpOnly: true`, `secure: true`, `path: '/'`), and `'lax'` in development.
- `client/src/services/api.js`:
  - Normalized trailing slashes on `VITE_API_URL` while preserving `withCredentials: true`.
- `server/tests/corsAndProdConfig.test.js` & `server/tests/setup.js`:
  - Added Supertest verification for Vercel production/preview preflight `OPTIONS`, blocked origins, `SameSite=None` + `Secure` in production, and full auth/content/product/profile flows.

## 3. Correct API Base URL
- **Render Backend API Base URL:**
  `https://shri-industries-t1rl.onrender.com/api/v1`

## 4. Required Environment Variables

### Render Dashboard (`shri-industries-t1rl`)
- `NODE_ENV` = `production`
- `CLIENT_URL` = `https://shriindustries-client.vercel.app,https://shri-industries-client-git-main-pallavxs-projects.vercel.app`
- `COOKIE_SAME_SITE` = `none` *(also now the automatic default in `production`)*
- Keep existing `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CLOUDINARY_*` values.

### Vercel Dashboard (`shri_industries-client` → Production & Preview)
- `VITE_API_URL` = `https://shri-industries-t1rl.onrender.com/api/v1`

## 5. Test Results
- **Backend Tests (`npm --prefix server test` against `shriindustries_test`):**
  - **1 passed (1) test file, 3 passed (3) tests** (`tests/corsAndProdConfig.test.js`):
    - Verified `204` `OPTIONS` preflight + `Access-Control-Allow-Origin` + `Access-Control-Allow-Credentials: true` for both `https://shriindustries-client.vercel.app` and `https://shri-industries-client-git-main-pallavxs-projects.vercel.app`, and verified unauthorized origins receive no `Access-Control-Allow-Origin`.
    - Verified `getCookieOptions()` returns `httpOnly: true`, `secure: true`, `sameSite: 'none'` when `NODE_ENV=production`.
    - Verified `register`, `/auth/me`, `/content`, `/products`, `/users/me` profile update, and `/auth/logout` with `Origin: https://shriindustries-client.vercel.app`.
- **Frontend Tests (`npm --prefix client test`):** **6 passed (6) test files, 17 passed (17) tests**.
- **Frontend Build (`npm --prefix client run build`):** Passed (`2324 modules transformed`, `built in 17.20s`).
- **Backend Syntax Check (`node --check server/src/app.js; node --check server/src/utils/jwt.js`):** Passed (exit code `0`).

## 6. Deployment Instructions
1. Commit and push the updated `server/src/app.js`, `server/src/utils/jwt.js`, and `client/src/services/api.js`.
2. In **Render Dashboard**, set `NODE_ENV=production`, `CLIENT_URL=https://shriindustries-client.vercel.app,https://shri-industries-client-git-main-pallavxs-projects.vercel.app`, and `COOKIE_SAME_SITE=none`, then trigger **Manual Deploy → Deploy latest commit**.
3. In **Vercel Dashboard**, verify `VITE_API_URL=https://shri-industries-t1rl.onrender.com/api/v1` is set for Production and Preview, then trigger **Redeploy**.
4. Once both Render and Vercel finish deploying, test live login, `/auth/me`, `/content`, `/products`, and profile updates on `https://shriindustries-client.vercel.app`.
