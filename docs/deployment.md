# ReviewShield AI — Production Deployment Guide

This guide details deployment to **Vercel** (React Client), **Render** (Node.js API & Python FastAPI), and **MongoDB Atlas** (Managed Cloud Database).

---

## 1. Database Deployment (MongoDB Atlas)

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Under **Network Access**, add `0.0.0.0/0` (or the specific outbound CIDRs of your Render services).
3. Under **Database Access**, create an application user (e.g. `reviewshield_user`).
4. Copy the connection URI:
   ```
   mongodb+srv://<username>:<password>@cluster0.mongodb.net/reviewshield_db?retryWrites=true&w=majority
   ```
5. Set `MONGODB_URI` in your Render server environment variables.

---

## 2. Python FastAPI ML Service Deployment (Render)

1. Connect your GitHub repository to [Render](https://render.com/).
2. Create a new **Web Service**:
   - **Name**: `reviewshield-ml-service`
   - **Root Directory**: `ml-service`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt && python -m datasets.prepare_dataset && python -m training.train_models`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
3. Add Environment Variables:
   - `ENVIRONMENT`: `production`
   - `API_KEY`: `reviewshield_internal_ml_service_token_2026`
   - `DEFAULT_FAKE_THRESHOLD`: `0.70`
4. Copy your live Render URL (e.g., `https://reviewshield-ml-service.onrender.com`).

---

## 3. Node.js Express API Deployment (Render)

1. Create a second **Web Service** on Render:
   - **Name**: `reviewshield-api`
   - **Root Directory**: `server`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
2. Add Environment Variables:
   - `NODE_ENV`: `production`
   - `PORT`: `10000`
   - `MONGODB_URI`: `<Your MongoDB Atlas Connection String>`
   - `JWT_SECRET`: `<Generate strong 64-character secret>`
   - `ML_SERVICE_URL`: `https://reviewshield-ml-service.onrender.com`
   - `ML_SERVICE_API_KEY`: `reviewshield_internal_ml_service_token_2026`
   - `CLIENT_URL`: `https://reviewshield-ai.vercel.app`
3. Execute seed script once deployed (via Render SSH or shell):
   ```bash
   npm run seed
   ```
4. Copy your live API URL (e.g., `https://reviewshield-api.onrender.com`).

---

## 4. React Client Deployment (Vercel)

1. Import your GitHub repository into [Vercel](https://vercel.com/).
2. Configure Project Settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add Environment Variables:
   - `VITE_API_URL`: `https://reviewshield-api.onrender.com/api`
   - `VITE_APP_NAME`: `ReviewShield AI`
4. Deploy. Vercel automatically builds and provides a worldwide CDN URL.
