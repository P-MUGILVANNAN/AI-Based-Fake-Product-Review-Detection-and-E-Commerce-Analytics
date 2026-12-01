# ReviewShield AI — Local Setup and Execution Manual

This guide describes how to start the three ReviewShield AI microservices on a local development workstation.

---

## Prerequisites
- **Node.js**: v18.0+ or v20.0+ (Tested on v24.x)
- **Python**: v3.11+ (Tested on v3.14.x)
- **MongoDB**: Local MongoDB instance (port 27017) or a MongoDB Atlas cloud URI.

---

## Step 1: Backend Server Setup (`server/`)

1. Open a terminal and navigate to `server/`:
   ```bash
   cd server
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Configure environment:
   Ensure `server/.env` is configured with your MongoDB URI:
   ```ini
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://127.0.0.1:27017/reviewshield_db
   JWT_SECRET=reviewshield_super_secure_jwt_secret_key_2026_change_in_production
   ML_SERVICE_URL=http://127.0.0.1:8000
   ML_SERVICE_API_KEY=reviewshield_internal_ml_service_token_2026
   ```
4. Verify database schema compilation:
   ```bash
   npm run test:db
   ```
5. Seed database with Admin, Sellers, Products, Orders, and AI Reviews:
   ```bash
   npm run seed
   ```
6. Start backend development server:
   ```bash
   npm run dev
   ```
   *Backend is available at http://localhost:5000 (Health probe: http://localhost:5000/api/health)*

---

## Step 2: Python ML Microservice Setup (`ml-service/`)

1. Open a second terminal and navigate to `ml-service/`:
   ```bash
   cd ml-service
   ```
2. (Optional) Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # Windows:
   .\venv\Scripts\activate
   # Linux/macOS:
   source venv/bin/activate
   ```
3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Generate gold-standard dataset and train baseline models:
   ```bash
   python -m datasets.prepare_dataset
   python -m training.train_models
   ```
5. Run the ML inference diagnostic test suite:
   ```bash
   python -m tests.test_inference
   ```
6. Start the FastAPI microservice:
   ```bash
   python -m uvicorn app.main:app --reload --port 8000
   ```
   *FastAPI docs: http://localhost:8000/docs | Health check: http://localhost:8000/health*

---

## Step 3: Frontend Client Setup (`client/`)

1. Open a third terminal and navigate to `client/`:
   ```bash
   cd client
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Start Vite development server:
   ```bash
   npm run dev
   ```
   *Frontend is available at http://localhost:5173*

---

## Demonstration Credentials
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@reviewshield.ai` | `AdminSecurePass2026!` |
| **Seller** | `techvanguard@seller.com` | `SellerPass2026!` |
| **Customer** | `aarav@customer.com` | `CustomerPass2026!` |

*(You can also click the quick one-click demo role buttons on the Sign In page)*
