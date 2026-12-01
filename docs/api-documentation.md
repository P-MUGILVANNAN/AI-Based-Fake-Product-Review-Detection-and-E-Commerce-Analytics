# ReviewShield AI — REST API Documentation

Base URLs:
- **Express Backend API**: `http://localhost:5000/api`
- **FastAPI ML Intelligence Service**: `http://localhost:8000`

---

## 1. Authentication Endpoints (`/api/auth`)

### `POST /api/auth/register`
Registers a new Customer or Seller.
- **Access**: Public (Rate-limited: 15 reqs / 15 min)
- **Request Body**:
  ```json
  {
    "name": "Aarav Sharma",
    "email": "aarav@customer.com",
    "password": "CustomerPass2026!",
    "role": "customer"
  }
  ```
  *(For sellers: include `"role": "seller"`, `"businessName": "Store Name"`, `"description": "..."`)*
- **Security Rule**: Admin accounts cannot be created via public registration (returns `400/403`).
- **Response `201 Created`**:
  ```json
  {
    "success": true,
    "message": "Customer registered successfully.",
    "token": "eyJhbGciOiJIUzI1NiIsIn...",
    "user": {
      "id": "6650a1b2...",
      "name": "Aarav Sharma",
      "email": "aarav@customer.com",
      "role": "customer",
      "status": "active"
    }
  }
  ```

### `POST /api/auth/login`
Authenticates a user and returns a signed JWT.
- **Access**: Public (Rate-limited: 15 reqs / 15 min)
- **Request Body**:
  ```json
  {
    "email": "admin@reviewshield.ai",
    "password": "AdminSecurePass2026!"
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "success": true,
    "token": "eyJhbGciOiJIUzI1NiIsIn...",
    "user": {
      "id": "6650a...",
      "name": "ReviewShield Chief Administrator",
      "email": "admin@reviewshield.ai",
      "role": "admin"
    }
  }
  ```

### `GET /api/auth/me`
Retrieves current authenticated profile.
- **Headers**: `Authorization: Bearer <token>`
- **Response `200 OK`**: User profile object and sellerProfile details when applicable.

---

## 2. Product Catalog (`/api/products`)

### `GET /api/products`
Retrieves paginated products with filtering.
- **Query Params**:
  - `search` (string): Search title or description
  - `category` (slug string): e.g. `electronics-audio`
  - `minPrice` / `maxPrice` (numbers)
  - `minRating` (integer, 1-5)
  - `sort` (string, e.g. `-createdAt`, `-averageRating`, `price`)
  - `page` (number, default 1)
  - `limit` (number, default 12)

### `GET /api/products/:id`
Retrieves single product details, fulfillment merchant profile, and NLP sentiment distribution.

### `POST /api/products`
- **Access**: Private (Seller / Admin)
- **Request Body**: `title`, `description`, `category`, `price`, `stock`, `sku`, `images`

---

## 3. Reviews & Order Verification (`/api/reviews`)

### `GET /api/products/:id/reviews`
Fetches paginated published reviews for a product.

### `POST /api/products/:id/reviews`
Submits a customer review.
- **Access**: Private (Customer only)
- **Behavior**:
  - Automatically verifies against `Order` collection to set `isVerifiedPurchase`.
  - Rejects duplicates for the same customer/product.
  - Automatically dispatches to Python ML microservice.
  - Auto-publishes low risk (<0.40) verified reviews, or queues for moderation if $\ge 0.70$.

### `GET /api/reviews/my-reviews`
Customer personal submission history showing review moderation state.

### `POST /api/reviews/:id/report`
Reports suspicious reviews with category reasons (`fake_promotional`, `competitor_sabotage`, etc.).

---

## 4. Seller Merchant APIs (`/api/seller`)
- `GET  /api/seller/dashboard`: Overview statistics.
- `GET  /api/seller/credibility`: Explainable 5-factor 0-100 score breakdown.
- `GET  /api/seller/reviews`: Reviews on seller's own products.
- `POST /api/seller/disputes`: Files evidentiary appeals on flagged reviews.
- `GET  /api/seller/disputes`: Lists filed appeals.

---

## 5. Administrative Moderation APIs (`/api/admin`)
- `GET   /api/admin/reviews/flagged`: Moderation queue.
- `PATCH /api/admin/reviews/:id/moderate`: Adjudicate review (`published`, `rejected_deceptive`, `inconclusive`).
- `GET   /api/admin/sellers`: Merchant applications.
- `PATCH /api/admin/sellers/:id/status`: Approve, reject, or suspend seller.
- `GET   /api/admin/analytics`: Aggregated platform metrics and time horizons.
- `GET   /api/admin/model-performance`: Model registry benchmarks.
- `GET   /api/admin/audit-logs`: Immutable system audit trail.
- `GET   /api/admin/export-csv`: CSV export.

---

## 6. Python FastAPI ML Microservice (`:8000`)
- `GET  /health`: Microservice health check.
- `POST /predict/fake-review`: Deception probability & signals.
- `POST /predict/sentiment`: VADER polarity & compound score.
- `POST /predict/analyze`: Combined single-pass inference.
- `POST /predict/batch`: High-throughput batch inference.
- `GET  /model-info`: Active model evaluation metrics and confusion matrix.
