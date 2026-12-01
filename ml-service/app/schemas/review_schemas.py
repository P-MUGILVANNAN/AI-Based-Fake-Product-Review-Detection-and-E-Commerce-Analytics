from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field


class ReviewInferenceRequest(BaseModel):
    review_text: str = Field(..., min_length=1, description="Raw customer review text")
    threshold: Optional[float] = Field(0.70, ge=0.0, le=1.0, description="Decision threshold for deceptive flag")


class BatchInferenceRequest(BaseModel):
    reviews: List[Dict[str, Any]] = Field(..., description="List of review objects containing id and review_text")
    threshold: Optional[float] = Field(0.70, ge=0.0, le=1.0)


class DeceptionPredictionResponse(BaseModel):
    reviewText: str
    predictedLabel: str
    fakeProbability: float
    confidence: float
    modelVersion: str
    threshold: float
    requiresHumanReview: bool
    signals: List[str]


class SentimentPredictionResponse(BaseModel):
    sentimentLabel: str
    compoundScore: float
    probabilities: Dict[str, float]


class UnifiedAnalysisResponse(BaseModel):
    reviewText: str
    deception: DeceptionPredictionResponse
    sentiment: SentimentPredictionResponse
    analysisTimestamp: str
