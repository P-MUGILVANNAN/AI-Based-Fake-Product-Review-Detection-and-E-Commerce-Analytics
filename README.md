# ReviewShield AI — Project Workspace

ReviewShield AI is an IEEE-inspired full-stack platform designed to detect deceptive e-commerce reviews using machine learning, compute explainable seller credibility ratings, and deliver interactive multi-role analytics.

## Folder Organization

```
reviewshield-ai/
  ├── client/          # Vite + React (JSX) + Bootstrap 5 Frontend
  ├── server/          # Node.js + Express.js + Mongoose REST Backend
  ├── ml-service/      # Python 3.11+ + FastAPI ML/NLP Service
  ├── docs/            # Academic & Architectural Documentation
  └── README.md        # Project Overview & Setup Guide
```

## Quick Verification Commands

### 1. Backend Service (`server/`)
```bash
cd server
npm install
npm run test:db
npm run dev
```

### 2. Machine Learning Service (`ml-service/`)
```bash
cd ml-service
python -m venv venv
# Windows:
.\venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Client (`client/`)
```bash
cd client
npm install
npm run dev
```
