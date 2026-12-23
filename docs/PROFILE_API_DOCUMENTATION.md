# Shri Industries — Profile API Documentation

Base URL: `/api/v1`

All `/users/me*` endpoints require an authenticated session (`protect` middleware verifying the HTTP-only `token` JWT cookie). Passwords and password hashes are never returned.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/users/me` | Authenticated | Get current user profile, business fields, avatar, and notification preferences |
| `PATCH` | `/users/me` | Authenticated | Update `name`, `phone`, `businessName`, `businessAddress` (email & role cannot be changed) |
| `PATCH` | `/users/me/avatar` | Authenticated | Upload profile photo (`multipart/form-data` field `avatar`) via Cloudinary/local fallback |
| `GET` | `/users/me/enquiries` | Authenticated | Paginated, searchable, status-filtered Contact & Distributor enquiries owned by `req.user.email` |
| `GET` | `/users/me/activity` | Authenticated | Real account, enquiry, or admin activity derived from MongoDB records |
| `PATCH` | `/users/me/preferences` | Authenticated | Update `notificationPreferences` and sync `newsletter` consent with `Newsletter` |
| `POST` | `/users/me/deactivation-request` | Authenticated (Non-Admin) | Record account deactivation request & optional reason for admin review |
| `PATCH` | `/auth/change-password` | Authenticated | Existing endpoint reused for changing password |
