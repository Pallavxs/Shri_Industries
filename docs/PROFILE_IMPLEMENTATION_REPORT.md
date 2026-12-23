# Shri Industries — Profile Portal Implementation Report

## 1. Overview
Upgraded `/profile` (`client/src/pages/Profile.jsx`) into a role-based, responsive account management portal matching the Shri Industries design system (`#103765` Navy, `#087FC1` Blue, `#F5F8FC` Background, `#D71920` Brand Red, Manrope/Inter).

## 2. Role-Based Sections Implemented
- **Profile Header:** Avatar (uploaded photo or initial), full name, email, role badge, account status (`Active` / `Deactivation Requested`), Admin Dashboard shortcut (admins only), and Logout button.
- **Navigation:** Desktop sidebar + mobile horizontal tab bar (`lg:hidden`).
  - **Customer:** `Overview`, `Personal Information`, `My Enquiries`, `Security & Privacy`, `Notifications`, `Help & Support`.
  - **Administrator:** `Overview`, `Personal Information`, `Security & Privacy`, `Help & Support` (plus Admin Dashboard shortcut and Recent Admin & Account Activity).
- **Overview:** Role summary, member-since date, submitted enquiry count (or admin access indicator), quick actions, and live recent activity from `GET /api/v1/users/me/activity`.
- **Personal Information:** Profile photo upload (`PATCH /api/v1/users/me/avatar`), full name, read-only email, phone number, optional business name & address (`PATCH /api/v1/users/me`).
- **My Enquiries:** Customer-only history across Contact and Distributor enquiries with reference ID, status badge, search, status filter, pagination, and View Details modal.
- **Security & Privacy:** Change password (`PATCH /api/v1/auth/change-password`) with `PasswordStrengthBar`, HTTP-only JWT cookie notice, and customer Account Deactivation Request form (`POST /api/v1/users/me/deactivation-request`).
- **Notifications:** Transactional (`enquiryUpdates`) vs. Marketing (`productAnnouncements`, `newsletter`, `businessUpdates`) preferences persisted to MongoDB and synced with the `Newsletter` collection.
- **Help & Support:** Trade support phone/hours, email, and quick links to `/contact`, `/become-a-distributor`, and `/#faq`.
