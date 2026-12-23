# Shri Industries — Remaining Issues & Operational Notes

## Resolved in Profile Picture (PFP) Implementation
- Implemented `PATCH /api/v1/users/profile-picture` and `DELETE /api/v1/users/profile-picture` with MIME + magic-byte validation, 5 MB file limit, predictable Cloudinary `public_id` (`shri-industries/profile-pictures/user-<id>-<ts>`), square crop transformation, and safe replacement/cleanup logic.
- Updated `GET /api/v1/auth/me` and `User` model with `profilePicture.url` / `profilePicture.publicId`.
- Added `UserAvatar` across `Navbar`, `AdminLayout`, `UsersManagement`, `AdminSettings`, and `Profile`, plus `ProfilePictureManager` with circular crop, zoom, drag/slider repositioning, upload progress, and immediate Redux sync.
- Verified with **7/7 backend test files (27/27 tests)** using mocked Cloudinary and **5/5 frontend test files (15/15 tests)** + `vite build`.

## Operational Notes
1. **Backend Server Restart:** Restart `npm --prefix server run dev` if an older Node process is still running so Express loads `/api/v1/users/profile-picture`.
2. **Cloudinary Credentials:** Production image hosting uses `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` from `server/.env`; when unset in local development, uploads fall back to `/uploads/`.
3. **Windows Test Environment:** `mongodb-memory-server` cannot spawn `mongod.exe` on this Windows host; backend Supertest suites run against the isolated `shriindustries_test` Atlas database.
