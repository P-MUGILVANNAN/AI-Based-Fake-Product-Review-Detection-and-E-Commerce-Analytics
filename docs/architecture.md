# ReviewShield AI — AI-Based Fake Product Review Detection and E-Commerce Analytics

An advanced, IEEE-inspired full-stack e-commerce intelligence platform that couples supervised deceptive review detection, multi-faceted sentiment analysis, Bayesian seller credibility scoring, and multi-role analytics dashboards.

---

## High-Level Architecture

```mermaid
flowchart TD
    subgraph ClientLayer["Frontend Presentation (Vite + React JSX + Bootstrap 5)"]
        UI_Cust["Customer Portal\n- Products & Reviews\n- Verified Submission\n- Appeals & Reports"]
        UI_Sell["Seller Dashboard\n- Product Management\n- Credibility Score Index\n- Flagged Review Disputes"]
        UI_Adm["Admin Command Center\n- Moderation Queue\n- Model Registry & Drift\n- System Audit Logs"]
    end

    subgraph APILayer["Backend Gateway (Node.js + Express.js REST API)"]
        AUTH["Auth & Role Guard (JWT + bcrypt)"]
        ROUTER["REST Controllers\n/api/auth, /api/products, /api/reviews,\n/api/seller, /api/admin, /api/ai"]
        VALID["express-validator & Sanitizer"]
        AUDIT["Immutable Audit Logging Engine"]
        SCORE["Bayesian Credibility Calculation Engine"]
    end

    subgraph DataLayer["Persistence Layer (MongoDB Atlas / Mongoose 8.x)"]
        M_USER[("Users & Roles")]
        M_PROD[("Products & Categories")]
        M_REV[("Reviews & Analyses")]
        M_DISP[("Disputes & Moderation Actions")]
        M_AUD[("Audit Logs & Model Registry")]
    end

    subgraph AILayer["AI / NLP Microservice (FastAPI + Python 3.11+)"]
        NLP_PRE["Text Preprocessing\n- Negation-Aware Tokenizer\n- Punctuation & Lexical Extractor"]
        ML_FAKE["Supervised Deception Classifier\n(TF-IDF + Calibrated Linear/Logistic)"]
        ML_SENT["Sentiment Engine\n(VADER & Pretrained Lexicons)"]
        EXP_SIG["Explainability Signal Generator\n(Confidence, Repetition, Sentiment Mismatch)"]
    end

    ClientLayer <-->|HTTPS / JSON REST API| APILayer
    APILayer <-->|Mongoose ODM / TCP| DataLayer
    APILayer <-->|Internal HTTP Service-Token Auth| AILayer
```

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, JavaScript JSX, Bootstrap 5, Bootstrap Icons, React Router DOM v6, Axios, Recharts, React Toastify |
| **Backend Gateway** | Node.js (CommonJS), Express.js, Mongoose 8, JWT, bcryptjs, express-validator, Helmet, CORS, Morgan |
| **Database** | MongoDB Atlas / Local MongoDB 7.x/8.x (Indexed schemas, ObjectId references, ACID compound constraints) |
| **AI / NLP Microservice** | Python 3.11+, FastAPI, Uvicorn, scikit-learn, pandas, NumPy, NLTK (VADER), joblib |
| **Security & Governance** | Role-Based Access Control (RBAC), Service Token Inter-Service Auth, Rate Limiting, Audit Trails |
