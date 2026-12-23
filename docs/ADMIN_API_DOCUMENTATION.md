# Shri Industries — Admin & Public API Documentation

Base URL: `/api/v1`

## 1. Testimonials (`/api/v1/testimonials`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/testimonials` | Public | Published testimonials sorted by `isFeatured`, `displayOrder`, `createdAt` |
| `POST` | `/testimonials/submit` | Public (Rate-limited) | Submit feedback (`isPublished: false`) |
| `GET` | `/testimonials/admin` | Admin | Paginated list, search, status/featured filters, and stats (`total`, `published`, `draft`, `featured`) |
| `GET` | `/testimonials/admin/:id` | Admin | Single testimonial details |
| `POST` | `/testimonials/admin` | Admin | Create testimonial (supports `multipart/form-data` `image` upload) |
| `PATCH` | `/testimonials/admin/:id` | Admin | Update testimonial (supports `image` upload) |
| `PATCH` | `/testimonials/admin/:id/status` | Admin | Toggle or set `isPublished` |
| `PATCH` | `/testimonials/admin/:id/featured` | Admin | Toggle or set `isFeatured` |
| `DELETE` | `/testimonials/admin/:id` | Admin | Delete testimonial and clean up uploaded image |

## 2. FAQs (`/api/v1/faqs`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/faqs` | Public | Published FAQs (optional `?category=`) sorted by `displayOrder` |
| `GET` | `/faqs/admin` | Admin | List all FAQs with search, category, status filters, and stats |
| `GET` | `/faqs/admin/:id` | Admin | Single FAQ details |
| `POST` | `/faqs/admin` | Admin | Create FAQ |
| `PATCH` | `/faqs/admin/:id` | Admin | Update FAQ |
| `PATCH` | `/faqs/admin/:id/status` | Admin | Toggle or set `isPublished` |
| `DELETE` | `/faqs/admin/:id` | Admin | Delete FAQ |

## 3. Newsletter (`/api/v1/newsletter`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/newsletter/subscribe` | Public (Rate-limited) | Subscribe or reactivate email; handles duplicates gracefully |
| `POST` | `/newsletter/unsubscribe` | Public (Rate-limited) | Mark subscriber as `unsubscribed` |
| `GET` | `/newsletter/admin` | Admin | Paginated subscriber list + `status` filter + `stats` |
| `GET` | `/newsletter/search` | Admin | Search subscribers by `email` or `name` (`?q=`) |
| `GET` | `/newsletter/stats` | Admin | Counts: `total`, `subscribed`, `unsubscribed`, `newThisMonth` |
| `PATCH` | `/newsletter/:id/status` | Admin | Update status (`subscribed` / `unsubscribed`) |
| `DELETE` | `/newsletter/:id` | Admin | Delete subscriber |
| `GET` | `/newsletter/export` | Admin | Download CSV (`Email,Name,Status,Source,SubscribedAt`) |

## 4. Users (`/api/v1/users`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/users/admin` | Admin | Paginated users (`search`, `role`, `status`, `sort`) |
| `GET` | `/users/admin/stats` | Admin | Counts: `total`, `active`, `inactive`, `admins`, `customers` |
| `GET` | `/users/admin/:id` | Admin | User details (password excluded) |
| `PATCH` | `/users/admin/:id/status` | Admin | Activate/deactivate user (blocks self-deactivation) |
