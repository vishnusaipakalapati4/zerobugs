"""
Reusable ML Prediction Engine for TeluguShield.
Loads the trained Joblib TF-IDF + LogisticRegression model once and serves
low-latency CPU predictions with uncertainty detection and feature attribution.
"""

import json
import re
import sys
import time
from pathlib import Path

import joblib
import numpy as np

BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from preprocessing import WORD_TOKEN_PATTERN, detect_language, normalize_text  # noqa: E402

MODEL_PATH = BASE_DIR / "models" / "telugushield_model.joblib"
METADATA_PATH = BASE_DIR / "models" / "model_metadata.json"
EVAL_REPORT_PATH = BASE_DIR / "models" / "evaluation_report.json"

WORD_TOKEN_RE = re.compile(WORD_TOKEN_PATTERN)

# Supplemental rule-based indicators kept strictly separate from ML prediction
SUPPLEMENTAL_RULES = [
    ("otp", r"\bOTP\b|ఓటీపీ", "Contains OTP reference"),
    ("kyc", r"\bKYC\b|కెవైసి|పాన్|PAN|ఆధార్|Aadhaar", "Contains KYC / identity verification reference"),
    ("url", r"https?://|www\.|\b(?:bit\.ly|tinyurl\.com|rb\.gy|wa\.me|t\.me)/|\.(?:xyz|top|click|tk)\b", "Contains external or shortened URL"),
    ("urgency", r"వెంటనే|ఇప్పుడే|\b(?:ventane|ippude|immediate|urgent|last\s*chance)\b", "Contains urgency phrasing"),
    ("block_threat", r"బ్లాక్|నిలిపివేయ|సస్పెండ్|\b(?:block|suspend|freeze|bandh|deactivated)\b", "Contains account/service blocking phrasing"),
    ("reward", r"బహుమతి|లాటరీ|క్యాష్‌?బ్యాక్|\b(?:bahumathi|lottery|free\s*gift|cashback|won|prize)\b", "Contains reward or prize phrasing"),
]


def extract_rule_indicators(text: str) -> list[dict]:
    """Supplemental pattern indicators — informational only, never overrides ML output."""
    found = []
    for key, pattern, desc in SUPPLEMENTAL_RULES:
        matches = re.findall(pattern, text, flags=re.IGNORECASE)
        if matches:
            found.append({
                "id": key,
                "label": desc,
                "matched_text": matches[0] if isinstance(matches[0], str) else str(matches[0]),
            })
    return found


class PredictionEngine:
    def __init__(self, model_path: Path = MODEL_PATH):
        self.model_path = model_path
        self.model = None
        self.metadata = {}
        self.eval_report = {}

    def load(self) -> None:
        if not self.model_path.exists():
            raise FileNotFoundError(f"Model file not found: {self.model_path}")
        self.model = joblib.load(self.model_path)
        if METADATA_PATH.exists():
            self.metadata = json.loads(METADATA_PATH.read_text(encoding="utf-8"))
        if EVAL_REPORT_PATH.exists():
            self.eval_report = json.loads(EVAL_REPORT_PATH.read_text(encoding="utf-8"))

    @property
    def is_loaded(self) -> bool:
        return self.model is not None

    def _top_contributing_features(self, transformed_vec, target_class: str, top_k: int = 5) -> list[dict]:
        """Compute actual linear model contributions (tfidf_value * coef) for explainability."""
        clf = self.model.named_steps["classifier"]
        union = self.model.named_steps["features"]

        class_idx = list(clf.classes_).index(target_class)
        coefs = clf.coef_[class_idx]
        row = transformed_vec.tocoo()

        if row.nnz == 0:
            return []

        word_vec = union.transformer_list[0][1]
        char_vec = union.transformer_list[1][1]
        word_names = word_vec.get_feature_names_out()
        char_names = char_vec.get_feature_names_out()
        word_dim = len(word_names)

        contributions = []
        for col, val in zip(row.col, row.data):
            contrib = float(val * coefs[col])
            if contrib <= 0:
                continue
            if col < word_dim:
                feat_name = str(word_names[col])
                feat_type = "word"
            else:
                feat_name = str(char_names[col - word_dim]).strip()
                feat_type = "char_ngram"
            if feat_name and not feat_name.startswith("__url__"):
                contributions.append({
                    "feature": feat_name,
                    "type": feat_type,
                    "contribution": round(contrib, 4),
                })

        # Deduplicate while keeping highest positive contributions (prefer readable word features)
        contributions.sort(key=lambda x: (1 if x["type"] == "word" else 0, x["contribution"]), reverse=True)
        seen = set()
        selected = []
        for item in contributions:
            key = item["feature"].lower()
            if key in seen:
                continue
            seen.add(key)
            selected.append(item)
            if len(selected) >= top_k:
                break
        return selected

    def predict(self, message: str) -> dict:
        if not self.is_loaded:
            raise RuntimeError("Model is not loaded.")

        t0 = time.perf_counter()
        raw_text = (message or "").strip()
        if not raw_text:
            raise ValueError("Message cannot be empty.")

        lang_info = detect_language(raw_text)
        normalized = normalize_text(raw_text)

        union = self.model.named_steps["features"]
        clf = self.model.named_steps["classifier"]

        vec = union.transform([normalized])
        probs = clf.predict_proba(vec)[0]
        classes = list(clf.classes_)

        scores = {cls: round(float(p), 4) for cls, p in zip(classes, probs)}
        sorted_probs = sorted(zip(classes, probs), key=lambda x: x[1], reverse=True)
        top_class, top_prob = sorted_probs[0]
        second_prob = sorted_probs[1][1] if len(sorted_probs) > 1 else 0.0
        margin = float(top_prob - second_prob)

        # Vocabulary coverage check for out-of-distribution / gibberish / minimal-evidence inputs
        word_vec = union.transformer_list[0][1]
        tokens = [t for t in WORD_TOKEN_RE.findall(normalized) if t != "__url__"]
        known_tokens = sum(1 for t in tokens if t in word_vec.vocabulary_)
        known_ratio = (known_tokens / len(tokens)) if tokens else 0.0
        nonzero_features = int(vec.nnz)

        risky_mass = float(scores.get("SCAM", 0.0) + scores.get("SUSPICIOUS", 0.0))
        ambiguous_safe_boundary = margin < 0.08 and not (top_class in {"SCAM", "SUSPICIOUS"} and risky_mass >= 0.75)

        is_uncertain = (
            nonzero_features < 4
            or (len(tokens) >= 2 and known_tokens == 0 and nonzero_features < 10)
            or (known_ratio < 0.22 and top_prob < 0.65)
            or top_prob < 0.40
            or ambiguous_safe_boundary
        )

        final_label = "UNCERTAIN" if is_uncertain else top_class
        if final_label == "SCAM":
            risk_level = "HIGH"
        elif final_label == "SUSPICIOUS":
            risk_level = "MEDIUM"
        elif final_label == "UNCERTAIN":
            risk_level = "UNCERTAIN"
        else:
            risk_level = "LOW"

        top_features = self._top_contributing_features(vec, top_class, top_k=5)
        rule_indicators = extract_rule_indicators(raw_text)

        if is_uncertain:
            explanation = (
                f"Model returned UNCERTAIN (top raw score {top_class}: {top_prob:.2f}, margin: {margin:.2f}, "
                f"known token coverage: {known_ratio:.0%}). Evidence is insufficient or out-of-distribution "
                "relative to the starter training corpus, so safety is not guaranteed."
            )
            recommendation = (
                "Treat this message cautiously and verify the sender independently before clicking links or sharing information."
            )
        elif final_label == "SCAM":
            feat_str = ", ".join(f"'{f['feature']}'" for f in top_features[:3]) or "learned scam n-grams"
            explanation = (
                f"ML classifier predicted SCAM (model score {scores['SCAM']:.2f}) in {lang_info['language']} text. "
                f"Highest-weight learned features contributing to this score include {feat_str}."
            )
            recommendation = (
                "Do not click links, share OTPs/PINs, update KYC via unverified prompts, or transfer money. "
                "Verify directly through the official app or helpline."
            )
        elif final_label == "SUSPICIOUS":
            feat_str = ", ".join(f"'{f['feature']}'" for f in top_features[:3]) or "promotional/solicitation patterns"
            explanation = (
                f"ML classifier predicted SUSPICIOUS (model score {scores['SUSPICIOUS']:.2f}) in {lang_info['language']} text. "
                f"Contributing learned features include {feat_str}."
            )
            recommendation = (
                "Verify the sender before replying, installing apps, paying fees, or sharing personal details."
            )
        else:
            feat_str = ", ".join(f"'{f['feature']}'" for f in top_features[:3]) or "routine conversational patterns"
            explanation = (
                f"ML classifier predicted SAFE (model score {scores['SAFE']:.2f}) in {lang_info['language']} text "
                f"based on learned features such as {feat_str}."
            )
            recommendation = (
                "No high-risk pattern detected by the starter model, though you should still avoid sharing OTPs or PINs with anyone."
            )

        elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)

        return {
            "label": final_label,
            "model_prediction": top_class,
            "language": lang_info["language"],
            "language_detection": lang_info,
            "risk_level": risk_level,
            "scores": scores,
            "model": self.metadata.get("model_name", "TF-IDF + Logistic Regression"),
            "model_version": self.metadata.get("model_version", "1.0.0"),
            "is_prediction": True,
            "is_uncertain": bool(is_uncertain),
            "processing_time_ms": elapsed_ms,
            "top_model_features": top_features,
            "rule_indicators": rule_indicators,
            "explanation": explanation,
            "recommendation": recommendation,
            "score_disclaimer": (
                "Classifier scores reflect uncalibrated Logistic Regression outputs on a starter synthetic corpus, "
                "not guaranteed fraud probabilities."
            ),
        }
