"""
ReviewShield AI - Model Evaluation & Diagnostic Verification Script
"""

import os
import json

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
METADATA_PATH = os.path.join(BASE_DIR, "models", "model_metadata.json")


def print_evaluation_summary():
    if not os.path.exists(METADATA_PATH):
        print(f"[Error] Metadata file not found at {METADATA_PATH}. Run training first.")
        return

    with open(METADATA_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    print("\n" + "="*80)
    print("      REVIEWSHIELD AI — HELD-OUT TEST SET EVALUATION BENCHMARK")
    print("="*80)
    print(f"Active Model  : {data.get('algorithm')}")
    print(f"Model Version : {data.get('version')}")
    print(f"Dataset       : {data['dataset_provenance']['name']}")
    print(f"License       : {data['dataset_provenance']['license']}")
    print(f"Total Dataset : {data['dataset_provenance']['total_samples']} balanced reviews (80/20 train/test split)")
    print("-"*80)

    metrics = data.get("evaluation_metrics", {})
    print(f"Accuracy      : {metrics.get('accuracy') * 100:.2f}%")
    print(f"Precision     : {metrics.get('precision') * 100:.2f}%")
    print(f"Recall        : {metrics.get('recall') * 100:.2f}%")
    print(f"F1-Score      : {metrics.get('f1_score'):.4f}")
    print(f"ROC-AUC       : {metrics.get('roc_auc'):.4f}")
    print(f"PR-AUC        : {metrics.get('pr_auc'):.4f}")
    print("\nConfusion Matrix:")
    cm = metrics.get("confusion_matrix", {})
    print(f"  True Negatives (Genuine detected genuine)  : {cm.get('true_negatives')}")
    print(f"  False Positives (Genuine flagged fake)     : {cm.get('false_positives')}")
    print(f"  False Negatives (Fake missed as genuine)   : {cm.get('false_negatives')}")
    print(f"  True Positives (Fake detected as fake)     : {cm.get('true_positives')}")
    print("="*80 + "\n")


if __name__ == "__main__":
    print_evaluation_summary()
