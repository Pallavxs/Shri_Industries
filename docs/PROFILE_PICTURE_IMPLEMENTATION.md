# Shri Industries — Profile Picture (PFP) Implementation

## 1. Frontend Architecture
- **`UserAvatar` (`client/src/components/common/UserAvatar.jsx`):** Reusable circular avatar component rendering `user.profilePicture.url || user.avatar.url` with automatic initials fallback when no picture is set.
- **App-Wide Integration:** Wired `UserAvatar` into:
  - Public `Navbar.jsx` (desktop user dropdown pill + mobile drawer user card)
  - `AdminLayout.jsx` (top header avatar + sidebar user card)
  - `UsersManagement.jsx` (desktop table, mobile cards, and User Details modal)
  - `AdminSettings.jsx` (admin profile card with shortcut to `/profile`)
  - `Profile.jsx` (header & Personal Information section via `ProfilePictureManager`)
- **`ProfilePictureManager` (`client/src/components/profile/ProfilePictureManager.jsx`):**
  - Validates JPG, JPEG, PNG, and WEBP up to 5 MB on the client.
  - Circular crop & positioning modal with drag-to-reposition, zoom slider (`1x`–`3x`), horizontal/vertical sliders, and HTML5 canvas 400x400 output.
  - Upload progress bar (`onUploadProgress`), duplicate-request prevention, Save/Cancel controls, and Remove Picture action.
  - Immediately updates Redux `auth.user` via `dispatch(setUser(data.user))` so all avatars update without refresh.

## 2. Backend Architecture & Security
- **User Model (`server/src/models/User.js`):** Added `profilePicture.url` and `profilePicture.publicId` (synced with `avatar` for backward compatibility).
- **Validation:** Multer memory storage (`5 MB` limit, JPEG/PNG/WEBP MIME check) + magic-byte signature verification (`isValidImageBuffer`) in `uploadHelper.js`.
- **Cloudinary Storage:** Uploads to `shri-industries/profile-pictures` with predictable `public_id: user-<userId>-<timestamp>` and 400x400 square face-centered crop transformation (`quality: 'auto'`, `fetch_format: 'auto'`).
- **Safe Replacement & Deletion:** New upload and DB save complete before deleting the previous `publicId`; if DB save fails, the newly uploaded image is cleaned up automatically.
