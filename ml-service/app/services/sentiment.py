"""
ReviewShield AI - Decoupled Sentiment Engine
Uses NLTK VADER Intensity Scoring and Term Saliency.
Sentiment polarity is completely decoupled from deception classification.
"""

from typing import Dict, Any, List
import nltk
from nltk.sentiment.vader import SentimentIntensityAnalyzer
from app.services.preprocessing import clean_text

# Ensure VADER lexicon is available
try:
    _vader = SentimentIntensityAnalyzer()
except Exception:
    _vader = None

# Built-in lightweight polarity lexicon fallback in case NLTK data is unavailable offline
LEXICON_FALLBACK = {
    "great": 2.0, "good": 1.5, "excellent": 2.5, "amazing": 2.8, "love": 2.2, "perfect": 2.5,
    "best": 2.5, "solid": 1.2, "pleased": 1.6, "recommend": 1.8, "helpful": 1.3, "clear": 1.2,
    "poor": -1.8, "bad": -2.0, "terrible": -2.8, "horrible": -3.0, "disappointed": -2.2,
    "broken": -2.0, "waste": -2.4, "worst": -2.8, "flaw": -1.5, "problem": -1.2, "disconnects": -1.2
}


def analyze_sentiment(text: str) -> Dict[str, Any]:
    """
    Computes sentiment compound polarity (-1.0 to +1.0) and label.
    Label Mapping:
      - compound >= 0.05: Positive
      - compound <= -0.05: Negative
      - otherwise: Neutral
    """
    clean = clean_text(text)
    if not clean:
        return {
            "sentiment_label": "neutral",
            "compound_score": 0.0,
            "probabilities": {"positive": 0.33, "neutral": 0.34, "negative": 0.33}
        }

    if _vader is not None:
        try:
            scores = _vader.polarity_scores(clean)
            compound = scores.get("compound", 0.0)
            return {
                "sentiment_label": "positive" if compound >= 0.05 else ("negative" if compound <= -0.05 else "neutral"),
                "compound_score": round(compound, 4),
                "probabilities": {
                    "positive": round(scores.get("pos", 0.0), 4),
                    "neutral": round(scores.get("neu", 0.0), 4),
                    "negative": round(scores.get("neg", 0.0), 4)
                }
            }
        except Exception:
            pass

    # Fallback lexicon calculation
    import re
    words = re.findall(r"\b\w+\b", clean.lower())
    score = sum(LEXICON_FALLBACK.get(w, 0.0) for w in words)
    # Normalize with hyperbolic tangent
    import math
    compound = math.tanh(score / 5.0)

    label = "positive" if compound >= 0.05 else ("negative" if compound <= -0.05 else "neutral")
    pos_p = max(0.05, min(0.9, 0.5 + compound * 0.4))
    neg_p = max(0.05, min(0.9, 0.5 - compound * 0.4))
    neu_p = max(0.05, 1.0 - (pos_p + neg_p))

    return {
        "sentiment_label": label,
        "compound_score": round(compound, 4),
        "probabilities": {
            "positive": round(pos_p, 4),
            "neutral": round(neu_p, 4),
            "negative": round(neg_p, 4)
        }
    }
