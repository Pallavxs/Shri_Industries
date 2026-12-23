# Shri Industries — Admin Backend Implementation

## 1. Models Implemented / Extended
- **`Testimonial` (`server/src/models/Testimonial.js`):** `name`, `designation`, `company`, `customerType`, `message`, `rating` (1–5), `location`, `image`, `imagePublicId`, `isPublished`, `isFeatured`, `displayOrder`, `timestamps`. Indexed on `{ isPublished: 1, isFeatured: -1, displayOrder: 1, createdAt: -1 }`.
- **`Faq` (`server/src/models/Faq.js`):** `question`, `answer`, `category`, `displayOrder`, `isPublished`, `timestamps`. Indexed on `{ isPublished: 1, category: 1, displayOrder: 1, createdAt: 1 }`.
- **`Newsletter` (`server/src/models/Newsletter.js`):** `email` (unique, lowercase), `name`, `status` (`subscribed` | `unsubscribed`), `source` (`website` | `contact` | `other`), `subscribedAt`, `unsubscribedAt`, `timestamps`. Indexed on `{ status: 1, subscribedAt: -1 }`.
- **`User` (`server/src/models/User.js`):** Existing model reused via `admin.controller.js` + `user.routes.js`.

## 2. Security & Validation
- All admin routes enforce `protect` (JWT HTTP-only cookie verification) + `requireAdmin` (`role === 'admin'`).
- Invalid MongoDB ObjectIds return `400` via `mongoose.Types.ObjectId.isValid`.
- Public newsletter subscribe/unsubscribe and testimonial feedback routes are protected by `express-rate-limit`.
- User admin routes exclude `password`, prevent self-deactivation, and preserve existing auth/registration guards.
