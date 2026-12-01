from fastapi import APIRouter
from app.core.config import settings
from datetime import datetime

router = APIRouter(tags=["Health & Status"])


@router.get("/health")
def get_health():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
        "models": {
            "fake_review_model": settings.DEFAULT_FAKE_REVIEW_MODEL_VERSION,
            "sentiment_model": settings.DEFAULT_SENTIMENT_MODEL_VERSION,
            "threshold": settings.DEFAULT_FAKE_THRESHOLD
        },
        "timestamp": datetime.utcnow().isoformat() + "Z"
    }
