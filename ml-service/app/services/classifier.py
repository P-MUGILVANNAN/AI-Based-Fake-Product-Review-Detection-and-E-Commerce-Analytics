"""
ReviewShield AI - Deception Classifier Inference Service
Loads serialized joblib artifact and executes calibrated predictions.
"""

import os
import joblib
from typing import Dict, Any, List
from app.services.preprocessing import tokenize_with_negation, extract_explainability_signals
from app.core.config import settings

_model = None
_metadata = None


def load_model():
    global _model, _metadata
    if _model is not None:
        return _model

    model_path = os.path.join(settings.MODEL_DIR, "fake_review_model.joblib")
    if os.path.exists(model_path):
        _model = joblib.load(model_path)
        print(f"[ML Service] Successfully loaded model from {model_path}")
    else:
        print(f"[ML Service Warning] Model not found at {model_path}. Running training fallback...")
        from training.train_models import train_and_evaluate_all
        train_and_evaluate_all()
        _model = joblib.load(model_path)

    return _model


def predict_fake_review(review_text: str, threshold: float = 0.70) -> Dict[str, Any]:
    """
    Executes supervised inference on review text.
    Returns probability, predicted label, threshold, and explainability signals.
    """
    model = load_model()
    processed_text = tokenize_with_negation(review_text)

    # Predict Probability
    if hasattr(model, "predict_proba"):
        prob_matrix = model.predict_proba([processed_text])
        # Probability of class 1 (deceptive / suspicious)
        fake_prob = float(prob_matrix[0][1])
    else:
        decision = model.decision_function([processed_text])[0]
        # Sigmoid calibration fallback
        import numpy as np
        fake_prob = float(1 / (1 + np.exp(-decision)))

    fake_prob = round(fake_prob, 4)

    # Determine label based on configurable threshold
    is_suspicious = fake_prob >= threshold
    predicted_label = "suspicious" if is_suspicious else "legitimate"

    # Confidence calculation: distance from decision uncertainty boundary
    confidence = round(max(fake_prob, 1.0 - fake_prob), 4)

    # Extract explainability signals
    signals = extract_explainability_signals(review_text, fake_prob)

    # Flag for human review if near threshold or high risk
    requires_human_review = fake_prob >= threshold or (fake_prob >= (threshold - settings.CONFIDENCE_MARGIN))

    return {
        "reviewText": review_text,
        "predictedLabel": predicted_label,
        "fakeProbability": fake_prob,
        "confidence": confidence,
        "modelVersion": settings.DEFAULT_FAKE_REVIEW_MODEL_VERSION,
        "threshold": threshold,
        "requiresHumanReview": requires_human_review,
        "signals": signals
    }
