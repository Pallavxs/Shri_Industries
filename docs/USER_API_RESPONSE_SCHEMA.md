# User API Response Schema

## 1. Auth User DTO (`toAuthUserDTO`)
Returned by:
- `GET /api/v1/auth/me`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/register`
- `PATCH /api/v1/auth/profile`

```json
{
  "success": true,
  "user": {
    "id": "65f1a2b3c4d5e6f7a8b9c0d1",
    "name": "Ravi Kumar",
    "email": "ravi@example.com",
    "phone": "9876543210",
    "role": "customer",
    "profilePicture": {
      "url": "https://res.cloudinary.com/.../avatar.png"
    },
    "businessName": "Sharma Enterprises",
    "businessAddress": "Industrial Area, Phase II",
    "createdAt": "2026-12-28T08:00:00.000Z"
  }
}
```

### Excluded Fields
- `password` (never selected or serialized)
- `PasswordReset` tokens
- Cloudinary `publicId`
- Duplicate `avatar` object
- `isActive`, `deactivationRequested`, `deactivationRequestedAt`, `deactivationReason`
- `updatedAt`, `__v`

## 2. Profile Portal User DTO (`toProfileUserDTO`)
Returned by:
- `GET /api/v1/users/me`
- `PATCH /api/v1/users/me`
- `PATCH /api/v1/users/profile-picture`
- `DELETE /api/v1/users/profile-picture`
- `PATCH /api/v1/users/me/preferences`
- `POST /api/v1/users/me/deactivation-request`

Extends `toAuthUserDTO` with account-portal-specific fields:
```json
{
  "notificationPreferences": {
    "enquiryUpdates": true,
    "productAnnouncements": false,
    "newsletter": false,
    "businessUpdates": false
  },
  "deactivationRequested": false,
  "deactivationRequestedAt": null
}
```
