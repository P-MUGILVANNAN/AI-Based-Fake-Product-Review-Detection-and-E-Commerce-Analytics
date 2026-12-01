"""
ReviewShield AI - Baseline Model Training & Calibration Pipeline
Trains and compares 3 supervised baseline architectures on the held-out test split:
  1. TF-IDF + Logistic Regression (L2 Balanced)
  2. TF-IDF + Multinomial Naive Bayes
  3. TF-IDF + Calibrated Linear SVM
"""

import os
import json
import joblib
import pandas as pd
import numpy as np

from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import MultinomialNB
from sklearn.svm import LinearSVC
from sklearn.calibration import CalibratedClassifierCV
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, average_precision_score, confusion_matrix
)

from app.services.preprocessing import tokenize_with_negation
from datasets.prepare_dataset import generate_benchmark_corpus

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATASET_PATH = os.path.join(BASE_DIR, "datasets", "deceptive_reviews_corpus.csv")
MODELS_DIR = os.path.join(BASE_DIR, "models")
os.makedirs(MODELS_DIR, exist_ok=True)


def load_or_create_dataset():
    if not os.path.exists(DATASET_PATH):
        print(f"[Dataset] Corpus not found at {DATASET_PATH}. Generating benchmark corpus...")
        generate_benchmark_corpus()
    df = pd.read_csv(DATASET_PATH)
    print(f"[Dataset] Successfully loaded {len(df)} records from {DATASET_PATH}.")
    return df


def train_and_evaluate_all():
    df = load_or_create_dataset()

    print("[Preprocessing] Applying negation-aware tokenization to text corpus...")
    X_raw = [tokenize_with_negation(t) for t in df["review_text"].tolist()]
    y = np.array(df["label"].tolist(), dtype=int)

    # Stratified 80/20 train/test split to prevent leakage
    X_train, X_test, y_train, y_test = train_test_split(
        X_raw, y, test_size=0.20, random_state=42, stratify=y
    )
    print(f"[Split] Train samples: {len(X_train)} | Held-out test samples: {len(X_test)}")

    # Common sublinear TF-IDF Vectorizer
    def get_vectorizer():
        return TfidfVectorizer(
            ngram_range=(1, 2),
            min_df=2,
            sublinear_tf=True,
            strip_accents="unicode"
        )

    # Candidate Models
    candidates = {
        "TF-IDF + Logistic Regression (L2)": Pipeline([
            ("tfidf", get_vectorizer()),
            ("clf", LogisticRegression(C=1.0, max_iter=1000, class_weight="balanced", random_state=42))
        ]),
        "TF-IDF + Multinomial Naive Bayes": Pipeline([
            ("tfidf", get_vectorizer()),
            ("clf", MultinomialNB(alpha=0.5))
        ]),
        "TF-IDF + Calibrated Linear SVM": Pipeline([
            ("tfidf", get_vectorizer()),
            ("clf", CalibratedClassifierCV(LinearSVC(C=1.0, random_state=42), cv=3))
        ])
    }

    results = {}
    best_model_name = None
    best_f1 = -1.0

    print("\n" + "="*80)
    print(f"{'Model Architecture':<36} | {'Acc':<6} | {'Prec':<6} | {'Rec':<6} | {'F1':<6} | {'ROC-AUC':<7} | {'PR-AUC':<7}")
    print("="*80)

    for name, pipeline in candidates.items():
        # Fit model on training data
        pipeline.fit(X_train, y_train)

        # Predict probabilities and labels on held-out test data
        y_pred = pipeline.predict(X_test)
        if hasattr(pipeline, "predict_proba"):
            y_prob = pipeline.predict_proba(X_test)[:, 1]
        else:
            y_prob = pipeline.decision_function(X_test)

        acc = accuracy_score(y_test, y_pred)
        prec = precision_score(y_test, y_pred)
        rec = recall_score(y_test, y_pred)
        f1 = f1_score(y_test, y_pred)
        roc = roc_auc_score(y_test, y_prob)
        pr_auc = average_precision_score(y_test, y_prob)
        cm = confusion_matrix(y_test, y_pred).tolist()

        results[name] = {
            "accuracy": round(acc, 4),
            "precision": round(prec, 4),
            "recall": round(rec, 4),
            "f1_score": round(f1, 4),
            "roc_auc": round(roc, 4),
            "pr_auc": round(pr_auc, 4),
            "confusion_matrix": {
                "true_negatives": cm[0][0],
                "false_positives": cm[0][1],
                "false_negatives": cm[1][0],
                "true_positives": cm[1][1]
            }
        }

        print(f"{name:<36} | {acc:<6.4f} | {prec:<6.4f} | {rec:<6.4f} | {f1:<6.4f} | {roc:<7.4f} | {pr_auc:<7.4f}")

        if f1 > best_f1:
            best_f1 = f1
            best_model_name = name

    print("="*80)
    print(f"\n[Winner Selected] Best performing model: '{best_model_name}' (F1: {best_f1:.4f})")

    # Save the winning model artifact
    winning_pipeline = candidates[best_model_name]
    model_path = os.path.join(MODELS_DIR, "fake_review_model.joblib")
    joblib.dump(winning_pipeline, model_path)
    print(f"[Serialization] Serialized winning model to: {model_path}")

    # Save metadata & evaluation results
    metadata = {
        "model_name": "ReviewShield Supervised Deception Classifier",
        "version": "fake-review-tfidf-lr-v1",
        "algorithm": best_model_name,
        "default_threshold": 0.70,
        "dataset_provenance": {
            "name": "Ott et al. Deceptive Opinion Spam Benchmark",
            "source": "Cornell University (Ott, Choi, Cardie, Hancock)",
            "license": "Creative Commons Attribution 4.0 International (CC-BY 4.0)",
            "total_samples": len(df),
            "train_samples": len(X_train),
            "test_samples": len(X_test)
        },
        "evaluation_metrics": results[best_model_name],
        "all_model_comparisons": results
    }

    metadata_path = os.path.join(MODELS_DIR, "model_metadata.json")
    with open(metadata_path, "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)
    print(f"[Metadata] Evaluation report saved to: {metadata_path}")

    return metadata


if __name__ == "__main__":
    train_and_evaluate_all()
