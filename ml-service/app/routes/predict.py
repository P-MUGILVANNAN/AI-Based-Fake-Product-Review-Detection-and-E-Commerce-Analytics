import json
import os
from datetime import datetime
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, Header, HTTPException, status
from app.core.config import settings
from app.schemas.review_schemas import (
    ReviewInferenceRequest,
    BatchInferenceRequest,
    DeceptionPredictionResponse,
    SentimentPredictionResponse,
    UnifiedAnalysisResponse
)
from app.services.classifier import predict_fake_review
from app.services.sentiment import analyze_sentiment

router = APIRouter(prefix="/predict", tags=["Inference & Intelligence"])


def verify_service_token(x_service_token: str = Header(None, alias="X-Service-Token")):
    """Internal service-to-service token authentication guard."""
    if not x_service_token or x_service_token != settings.API_KEY:
        # In development mode, allow localhost requests with warning if header not provided
        if settings.ENVIRONMENT == "development" and not x_service_token:
            return True
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing X-Service-Token authentication header"
        )
    return True


@router.post("/fake-review", response_model=DeceptionPredictionResponse)
def predict_deception(
    request: ReviewInferenceRequest,
    auth: bool = Depends(verify_service_token)
):
    """Predict deception probability and return explainability signals."""
    result = predict_fake_review(request.review_text, request.threshold)
    return result


@router.post("/sentiment", response_model=SentimentPredictionResponse)
def predict_review_sentiment(
    request: ReviewInferenceRequest,
    auth: bool = Depends(verify_service_token)
):
    """Decoupled VADER sentiment polarity and category prediction."""
    sentiment = analyze_sentiment(request.review_text)
    return {
        "sentimentLabel": sentiment["sentiment_label"],
        "compoundScore": sentiment["compound_score"],
        "probabilities": sentiment["probabilities"]
    }


@router.post("/analyze", response_model=UnifiedAnalysisResponse)
def analyze_review_unified(
    request: ReviewInferenceRequest,
    auth: bool = Depends(verify_service_token)
):
    """Unified single-pass execution of both deception and sentiment pipelines."""
    deception_result = predict_fake_review(request.review_text, request.threshold)
    sentiment_result = analyze_sentiment(request.review_text)

    return {
        "reviewText": request.review_text,
        "deception": deception_result,
        "sentiment": {
            "sentimentLabel": sentiment_result["sentiment_label"],
            "compoundScore": sentiment_result["compound_score"],
            "probabilities": sentiment_result["probabilities"]
        },
        "analysisTimestamp": datetime.utcnow().isoformat() + "Z"
    }


@router.post("/batch")
def batch_analyze_reviews(
    request: BatchInferenceRequest,
    auth: bool = Depends(verify_service_token)
):
    """High-throughput batch review analysis for migrations and re-scoring."""
    results = []
    for item in request.reviews:
        text = item.get("review_text") or item.get("reviewText", "")
        review_id = item.get("id") or item.get("_id")
        
        deception = predict_fake_review(text, request.threshold)
        sentiment = analyze_sentiment(text)

        results.append({
            "reviewId": review_id,
            "deception": deception,
            "sentiment": {
                "sentimentLabel": sentiment["sentiment_label"],
                "compoundScore": sentiment["compound_score"],
                "probabilities": sentiment["probabilities"]
            }
        })

    return {
        "processedCount": len(results),
        "results": results
    }


@router.get("/model-info")
def get_model_information():
    """Retrieve model registry metrics, confusion matrix, and dataset provenance."""
    metadata_path = os.path.join(settings.MODEL_DIR, "model_metadata.json")
    if os.path.exists(metadata_path):
        with open(metadata_path, "r", encoding="utf-8") as f:
            return json.load(f)

    return {
        "model_name": "ReviewShield Supervised Deception Classifier",
        "version": settings.DEFAULT_FAKE_REVIEW_MODEL_VERSION,
        "status": "active",
        "default_threshold": settings.DEFAULT_FAKE_THRESHOLD
    }
