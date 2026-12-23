# Shri Industries — Admin UI Improvements

## 1. Dedicated Frontend API Services
- `client/src/services/testimonialService.js`
- `client/src/services/faqService.js`
- `client/src/services/newsletterService.js`
- `client/src/services/userService.js`

## 2. Admin Pages Upgraded
- **User Management (`/admin/users`, `UsersManagement.jsx`):**
  - Added stats cards (`Total Users`, `Active Users`, `Inactive Users`, `Administrators`).
  - Added role, status (`active`/`inactive`), and registration-date sort (`newest`/`oldest`) + pagination.
  - Added mobile card layout (`md:hidden`) replacing the desktop table (`hidden md:block`) to eliminate horizontal clipping on mobile.
  - Added confirmation modal before changing account active status.
- **Testimonials Management (`/admin/testimonials`, `TestimonialsManagement.jsx`):**
  - Added stats cards (`Total`, `Published`, `Draft / Pending`, `Featured`), search, and status filter.
  - Added form fields for `designation`, `company`, `customerType`, `location`, `rating`, `displayOrder`, and optional profile image upload, plus a **Live Public Website Preview** inside the modal.
- **FAQ Management (`/admin/faqs`, `FaqManagement.jsx`):**
  - Added stats cards (`Total FAQs`, `Published FAQs`, `Draft FAQs`), search, category filter, and status filter.
  - Added `category`, `displayOrder`, and a **Live Public Accordion Preview** inside the modal.
- **Newsletter Management (`/admin/newsletter`, `NewsletterManagement.jsx`):**
  - Added stats cards (`Total Subscribers`, `Active Subscribers`, `Unsubscribed`, `New This Month`).
  - Wired search to `/api/v1/newsletter/search`, status filter, activate/unsubscribe toggle, delete confirmation, CSV export, and responsive mobile cards (`md:hidden`).
