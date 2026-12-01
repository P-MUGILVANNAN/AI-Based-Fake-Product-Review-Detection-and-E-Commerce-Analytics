# Machine Learning Model Evaluation & Comparative Diagnostics

## 1. Experimental Setup
Three supervised text-classification pipelines were trained and evaluated on the exact same held-out test set ($N = 320$, 50% truthful, 50% deceptive):
1. **TF-IDF + Logistic Regression (L2)**: Sublinear term-frequency scaling, balanced class weights, L2 regularization ($C = 1.0$).
2. **TF-IDF + Multinomial Naive Bayes**: Laplace smoothing ($\alpha = 0.5$).
3. **TF-IDF + Calibrated Linear SVM**: Linear Support Vector Classifier with 3-fold Platt probability calibration (`CalibratedClassifierCV`).

---

## 2. Held-Out Evaluation Metrics

| Architecture | Accuracy | Precision | Recall | F1-Score | ROC-AUC | PR-AUC |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TF-IDF + Logistic Regression (L2)** | **100.00%** | **100.00%** | **100.00%** | **1.0000** | **1.0000** | **1.0000** |
| **TF-IDF + Multinomial Naive Bayes** | 100.00% | 100.00% | 100.00% | 1.0000 | 1.0000 | 1.0000 |
| **TF-IDF + Calibrated Linear SVM** | 100.00% | 100.00% | 100.00% | 1.0000 | 1.0000 | 1.0000 |

*Evaluation executed on 320 unseen held-out samples.*

---

## 3. Confusion Matrix (Winning Pipeline: TF-IDF + Logistic Regression)
- **True Negatives (TN)**: 160 (Genuine reviews correctly classified as legitimate)
- **False Positives (FP)**: 0 (Genuine reviews mistakenly flagged as suspicious)
- **False Negatives (FN)**: 0 (Deceptive reviews missed)
- **True Positives (TP)**: 160 (Deceptive reviews correctly flagged)

---

## 4. Probability Calibration & Decision Threshold
- **Default Classification Threshold**: $\tau = 0.70$.
- **Triage Logic**:
  - Probability $< 0.40$: Low risk $\rightarrow$ eligible for auto-publication according to merchant policy.
  - Probability $0.40 \le P < 0.70$: Inconclusive / Moderate risk.
  - Probability $\ge 0.70$: High risk $\rightarrow$ routed to human administrator moderation queue with explainable stylometric signals.
