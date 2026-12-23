# Shri Industries — Profile Portal Testing Report

## 1. Backend Integration Tests (`npm --prefix server test`)
- **Environment:** Vitest + Supertest against isolated `shriindustries_test` MongoDB Atlas database
- **Result:** **6 passed (6) test files, 24 passed (24) tests** (0 failed, 0 skipped)
- **Profile Suite (`tests/profile.test.js`, 4 passed):**
  - Requires authentication (`401` when unauthenticated), updates profile/business fields, blocks role escalation, never exposes `password`.
  - Uploads avatar image and rejects invalid MIME types (`400`).
  - Enforces strict enquiry ownership on `/users/me/enquiries` with search, status filtering, and `/users/me/activity`.
  - Persists notification preferences, syncs newsletter consent, and handles deactivation requests while blocking admin self-deactivation.

## 2. Frontend Tests (`npm --prefix client test`)
- **Environment:** Vitest + React Testing Library
- **Result:** **4 passed (4) test files, 12 passed (12) tests** (0 failed, 0 skipped)
- **Profile Suite (`src/tests/profile.test.jsx`, 2 passed):**
  - Customer view: renders Overview & activity, updates Personal Information, views My Enquiries & details modal, saves Notification preferences.
  - Admin view: renders Admin Dashboard shortcut and hides customer-only `My Enquiries` and `Notifications` tabs.

## 3. Production Build (`npm --prefix client run build`)
- **Bundler:** Vite v7.3.8
- **Result:** **Passed** (`built in 1m 10s`, `Profile-BrnwHlFO.js 25.03 kB`).
