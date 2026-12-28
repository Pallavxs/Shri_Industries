# User Data & `/auth/me` Flow Audit

## 1. Traced End-to-End Flow
1. **MongoDB Schema (`server/src/models/User.js`)**: Stores `name`, `email`, `phone`, `password` (`select: false`), `role`, `isActive`, `avatar` (`url`, `publicId`), `profilePicture` (`url`, `publicId`), `businessName`, `businessAddress`, `notificationPreferences`, `deactivationRequested`, `deactivationReason`, `deactivationRequestedAt`, `createdAt`, `updatedAt`.
2. **Auth & Middleware (`protect`, `auth.controller.js`)**:
   - `protect` decodes the JWT (`id`, `role`), loads the active user from MongoDB, and attaches `req.user`.
   - `GET /api/v1/auth/me`, `POST /api/v1/auth/login`, and `POST /api/v1/auth/register` previously serialized `req.user` through `sanitizeUser`.
3. **Profile Controllers (`userProfile.controller.js`)**:
   - `GET /api/v1/users/me`, `PATCH /api/v1/users/me`, `PATCH /api/v1/users/profile-picture`, and `DELETE /api/v1/users/profile-picture` previously serialized through a duplicated `formatUser` helper.
4. **Frontend (`authSlice.js`, `Profile.jsx`, `AdminSettings.jsx`, `UserAvatar.jsx`)**:
   - `fetchCurrentUser` calls `GET /api/v1/auth/me` on app boot and stores `data.user` in Redux `state.auth.user`.

## 2. Root Causes Identified
1. **Duplicated & Oversharing Serializers (`sanitizeUser` & `formatUser`)**:
   - Returned **both** `profilePicture` and `avatar` objects on every auth/profile response.
   - Exposed Cloudinary internal `publicId` inside `profilePicture` and `avatar`.
   - Exposed unnecessary internal flags/metadata (`isActive`, `deactivationRequested`, `deactivationRequestedAt`, `updatedAt`, and `notificationPreferences`) on `GET /api/v1/auth/me`, `POST /api/v1/auth/login`, and `POST /api/v1/auth/register`.
2. **Incomplete Field Allowlist on `PATCH /api/v1/auth/profile`**:
   - `updateProfileValidator` and `auth.controller.js` (`updateProfile`) only accepted `name` and `phone`, ignoring `businessName` and `businessAddress`.
3. **Profile Hydration Coupling**:
   - `Profile.jsx` and `AdminSettings.jsx` relied solely on `state.auth.user` (populated by `/auth/me`) for `notificationPreferences` and `deactivationRequested`, rather than hydrating from `/api/v1/users/me`.
