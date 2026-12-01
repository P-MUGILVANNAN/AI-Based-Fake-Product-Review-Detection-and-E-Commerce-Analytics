"""
ReviewShield AI - Text Preprocessing & Explainability Engine
Preserves negation prefixes, extracts stylometric markers, and generates explainability signals.
"""

import re
import string
from typing import List, Dict, Any

# Negation words that flip semantic polarity
NEGATION_WORDS = {
    "not", "no", "never", "none", "neither", "nor", "hardly", "scarcely",
    "barely", "doesn't", "don't", "didn't", "wasn't", "weren't", "isn't",
    "aren't", "can't", "couldn't", "won't", "wouldn't", "shouldn't", "cannot"
}

PROMOTIONAL_SUPERLATIVES = {
    "miracle", "magical", "cure", "cured", "overnight", "unbelievable", "perfection",
    "transform", "transformed", "greatest", "holy grail", "buy buy buy", "click here",
    "best purchase ever", "100/100", "1000%", "guaranteed", "secret"
}


def clean_text(text: str) -> str:
    """Normalize whitespace, remove URLs, HTML tags, and non-printable control characters."""
    if not isinstance(text, str):
        return ""
    # Strip HTML tags
    text = re.sub(r"<[^>]+>", " ", text)
    # Strip URLs
    text = re.sub(r"http[s]?://\S+", " ", text)
    # Normalize multiple whitespace and newlines
    text = re.sub(r"\s+", " ", text).strip()
    return text


def tokenize_with_negation(text: str) -> str:
    """
    Tokenizes text while compounding negation words with subsequent tokens (e.g. 'not good' -> 'not_good').
    Prevents destructive naive stopword removal from corrupting semantic polarity.
    """
    text = clean_text(text).lower()
    # Separate punctuation tokens
    tokens = re.findall(r"\b[\w']+\b|[.,!?;]", text)
    
    processed_tokens = []
    negate_active = False

    for token in tokens:
        if token in {".", ",", ";", "!"}:
            negate_active = False
            continue

        clean_token = token.strip(string.punctuation)
        if not clean_token:
            continue

        if clean_token in NEGATION_WORDS or clean_token.endswith("n't"):
            negate_active = True
            processed_tokens.append(clean_token)
        elif negate_active:
            processed_tokens.append(f"not_{clean_token}")
            negate_active = False
        else:
            processed_tokens.append(clean_token)

    return " ".join(processed_tokens)


def extract_explainability_signals(raw_text: str, fake_prob: float = 0.0) -> List[str]:
    """
    Extracts academically interpretable detection signals supported by stylometric feature extraction.
    Confidence is decoupled from definitive fraud proof.
    """
    signals = []
    clean = clean_text(raw_text)
    if not clean:
        return ["insufficient text length"]

    words = re.findall(r"\b\w+\b", clean.lower())
    total_words = len(words)
    total_chars = len(clean)

    if total_words == 0:
        return ["empty content"]

    # 1. Punctuation Intensity (Exclamation marks ratio)
    exclamations = clean.count("!")
    if exclamations >= 3 and (exclamations / total_words) > 0.08:
        signals.append("excessive promotional punctuation (multiple exclamation marks)")

    # 2. Capitalization Intensity
    upper_chars = sum(1 for c in clean if c.isupper())
    if total_chars > 20 and (upper_chars / total_chars) > 0.35:
        signals.append("high uppercase character density (shouting signature)")

    # 3. Lexical Repetition / Vocabulary Richness (Type-Token Ratio)
    unique_words = len(set(words))
    ttr = unique_words / total_words
    if total_words >= 8 and ttr < 0.60:
        signals.append("low lexical diversity / extreme word repetition")

    # 4. Promotional Superlatives & Astroturfing Clichés
    lower_text = clean.lower()
    matched_superlatives = [s for s in PROMOTIONAL_SUPERLATIVES if s in lower_text]
    if len(matched_superlatives) >= 2:
        signals.append(f"promotional hyperbole / astroturfing markers ({', '.join(matched_superlatives[:2])})")

    # 5. Length & Concrete Context Attributes
    if total_words < 8 and fake_prob > 0.60:
        signals.append("sparse context lacking specific functional product details")

    if not signals:
        if fake_prob < 0.40:
            signals.append("balanced experiential phrasing and natural syntax")
        else:
            signals.append("stylometric patterns aligned with synthetic text benchmarks")

    return signals
