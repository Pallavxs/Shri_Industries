# Shri Industries — Profile Picture API Documentation

Base URL: `/api/v1`

All profile picture endpoints require an authenticated session (`protect` middleware verifying the HTTP-only `token` JWT cookie). Users can only modify or delete their own profile picture (`req.user._id`).

## Endpoints

### 1. Get Authenticated User
- **GET** `/api/v1/auth/me`
- **Response (`200`):** `{ success: true, user: { id, name, email, phone, role, isActive, profilePicture: { url, publicId }, ... } }`

### 2. Upload / Replace Profile Picture
- **PATCH** `/api/v1/users/profile-picture`
- **Content-Type:** `multipart/form-data`
- **Field:** `profilePicture` (JPG, JPEG, PNG, or WEBP; max 5 MB; verified via MIME + magic bytes)
- **Behavior:** Uploads to Cloudinary `shri-industries/profile-pictures` with 400x400 square crop (`user-<id>-<timestamp>`), updates MongoDB, and deletes previous Cloudinary image after save succeeds.
- **Response (`200`):** `{ success: true, message: "Profile picture updated successfully.", user }`
- **Errors:** `400` (missing/invalid/spoofed/oversized file), `401` (unauthenticated), `500` (storage failure).

### 3. Remove Profile Picture
- **DELETE** `/api/v1/users/profile-picture`
- **Behavior:** Deletes stored Cloudinary image (if `publicId` exists) and clears `profilePicture` & `avatar` fields on the user document.
- **Response (`200`):** `{ success: true, message: "Profile picture removed successfully.", user }`
