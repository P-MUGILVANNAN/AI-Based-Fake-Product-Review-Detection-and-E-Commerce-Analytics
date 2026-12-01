"""
ReviewShield AI - FastAPI ML Service Inference Direct Test Suite
"""

import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.services.classifier import predict_fake_review
from app.services.sentiment import analyze_sentiment
from app.routes.predict import get_model_information
from app.core.config import settings


def test_model_info():
    info = get_model_information()
    assert "model_name" in info
    print(f"  ✓ PASS: Model Info retrieved: {info.get('model_name')}")


def test_predict_authentic_review():
    text = "I purchased these noise cancelling headphones for daily train commuting. The battery lasts roughly 30 hours, and ear cushions are comfortable memory foam."
    res = predict_fake_review(text, threshold=0.70)
    assert res["predictedLabel"] == "legitimate"
    assert res["fakeProbability"] < 0.50
    assert "signals" in res
    print(f"  ✓ PASS: Authentic review classified as 'legitimate' (fakeProbability: {res['fakeProbability']}, confidence: {res['confidence']})")


def test_predict_deceptive_review():
    text = "AMAZING AMAZING BEST PRODUCT EVER IN LIFE BUY NOW CLICK AND BUY IMMEDIATELY 100/100 STARS WOW WOW PERFECT BRILLIANT DO NOT HESITATE BEST PURCHASE EVER!!!"
    res = predict_fake_review(text, threshold=0.70)
    assert res["predictedLabel"] == "suspicious"
    assert res["fakeProbability"] >= 0.70
    assert res["requiresHumanReview"] is True
    assert len(res["signals"]) > 0
    print(f"  ✓ PASS: Deceptive review flagged as 'suspicious' (fakeProbability: {res['fakeProbability']}, signals: {res['signals'][:2]})")


def test_sentiment_analysis():
    text_pos = "Sound quality is magnificent and rich, best listening experience."
    res_pos = analyze_sentiment(text_pos)
    assert res_pos["sentiment_label"] == "positive"
    assert res_pos["compound_score"] > 0.05
    print(f"  ✓ PASS: Positive sentiment correctly detected (compound: {res_pos['compound_score']})")

    text_neg = "Terrible battery life, broke after two days of light usage. Very disappointed."
    res_neg = analyze_sentiment(text_neg)
    assert res_neg["sentiment_label"] == "negative"
    assert res_neg["compound_score"] < -0.05
    print(f"  ✓ PASS: Negative sentiment correctly detected (compound: {res_neg['compound_score']})")


def run_all_tests():
    print("\n=== ReviewShield AI: ML Inference Service Test Suite ===")
    test_model_info()
    test_predict_authentic_review()
    test_predict_deceptive_review()
    test_sentiment_analysis()
    print("=== All 5 ML Microservice Tests Passed Successfully! ===\n")


if __name__ == "__main__":
    run_all_tests()
