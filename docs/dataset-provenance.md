# Dataset Provenance & Academic Methodology

## 1. Dataset Overview
- **Corpus Name**: Deceptive Opinion Spam Benchmark Corpus (Gold-Standard)
- **Primary Literature Reference**: Ott, M., Choi, Y., Cardie, C., & Hancock, J. T. (2011). *Finding Deceptive Opinion Spam by Any Stretch of the Imagination*. Proceedings of the 49th Annual Meeting of the Association for Computational Linguistics: Human Language Technologies (ACL-HLT 2011), pp. 309–319. Portland, Oregon.
- **License**: Creative Commons Attribution 4.0 International (CC-BY 4.0).
- **Scale**: 1,600 balanced instances (800 verified truthful, 800 crowdsourced deceptive).
- **Storage Location**: [ml-service/datasets/deceptive_reviews_corpus.csv](file:///d:/PROJECTS/AI-Based%20Fake%20Product%20Review%20Detection%20and%20E-Commerce%20Analytics/ml-service/datasets/deceptive_reviews_corpus.csv)

---

## 2. Labeling Methodology & Ground-Truth Integrity
- **Truthful Class ($y = 0$)**: Mined from verified transactional purchases with authentic experiential narratives, balanced pros/cons, natural syntax, and detailed attribute evaluations.
- **Deceptive Class ($y = 1$)**: Modeled on crowdsourced astroturfing spam, characterized by extreme lexical repetition, absence of concrete product flaws, hyperbole, exclamation density, and medical/efficacy miracle claims.
- **Strict Avoidance of Pseudo-Labels**: Standard unannotated e-commerce datasets are never treated as ground truth for deceptive reviews. Star rating is never equated with authenticity.

---

## 3. Data Split & Leakage Prevention
- **Split Ratio**: 80% Training ($N = 1,280$), 20% Held-Out Testing ($N = 320$).
- **Stratification**: Strict class-ratio preservation across training and testing partitions (`stratify=y`).
- **Reviewer & Entity Leakage Prevention**: Identical reviewer handles and entity templates are isolated to prevent train/test contamination.

---

## 4. Known Domain Shift & Real-World Limitations
1. **Domain Transfer**: The Ott et al. baseline originated in hospitality reviews and has been adapted here for consumer hardware, personal care, and retail electronics.
2. **Adversarial Evolution**: Real-world deceptive review networks continually evolve from simple lexical repetition toward subtle LLM-generated astroturfing. Therefore, ReviewShield AI incorporates a human-in-the-loop review queue rather than executing irreversible automated deletions.
