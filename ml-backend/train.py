"""
Training pipeline for TeluguShield ML classifier.

Architecture:
Text -> TextNormalizer -> FeatureUnion(Word TF-IDF + Char TF-IDF) -> LogisticRegression
"""

import inspect
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

import joblib
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import FeatureUnion, Pipeline

BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from preprocessing import TextNormalizer, WORD_TOKEN_PATTERN, normalize_text  # noqa: E402
from evaluate import evaluate_model  # noqa: E402

DATASET_PATH = BASE_DIR / "dataset" / "telugushield_dataset.csv"
MODELS_DIR = BASE_DIR / "models"
MODEL_PATH = MODELS_DIR / "telugushield_model.joblib"
METADATA_PATH = MODELS_DIR / "model_metadata.json"
TEST_SPLIT_PATH = MODELS_DIR / "test_split.csv"

MODEL_VERSION = "1.0.0"


def build_pipeline(c_value: float = 2.0) -> Pipeline:
    features = FeatureUnion(
        transformer_list=[
            (
                "word_tfidf",
                TfidfVectorizer(
                    ngram_range=(1, 2),
                    sublinear_tf=True,
                    min_df=1,
                    max_features=8000,
                    token_pattern=WORD_TOKEN_PATTERN,
                    lowercase=False,  # TextNormalizer already normalizes Latin casing
                ),
            ),
            (
                "char_tfidf",
                TfidfVectorizer(
                    analyzer="char_wb",
                    ngram_range=(3, 5),
                    sublinear_tf=True,
                    min_df=2,
                    max_features=12000,
                    lowercase=False,
                ),
            ),
        ]
    )

    lr_params = inspect.signature(LogisticRegression).parameters
    reg_kwargs = {"alpha": 1.0 / c_value} if "alpha" in lr_params else {"C": c_value}

    return Pipeline(
        steps=[
            ("normalizer", TextNormalizer()),
            ("features", features),
            (
                "classifier",
                LogisticRegression(
                    **reg_kwargs,
                    max_iter=1000,
                    class_weight="balanced",
                    random_state=42,
                ),
            ),
        ]
    )


def train_and_save() -> dict:
    if not DATASET_PATH.exists():
        raise FileNotFoundError(f"Dataset not found at {DATASET_PATH}")

    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    df = pd.read_csv(DATASET_PATH)

    # Deduplicate using normalized message text to prevent split leakage
    df["norm_key"] = df["message"].astype(str).map(normalize_text)
    df = df.drop_duplicates(subset=["norm_key"]).reset_index(drop=True)

    strat_key = df["label"].astype(str) + "::" + df["language"].astype(str)

    # 70% train, 15% validation, 15% held-out test
    train_df, temp_df = train_test_split(
        df, test_size=0.30, random_state=42, stratify=strat_key
    )
    temp_strat = temp_df["label"].astype(str) + "::" + temp_df["language"].astype(str)
    val_df, test_df = train_test_split(
        temp_df, test_size=0.50, random_state=42, stratify=temp_strat
    )

    # Persist held-out test split for reproducible evaluation
    test_df[["message", "language", "label"]].to_csv(TEST_SPLIT_PATH, index=False)

    # Tune regularization parameter C on validation split using Macro F1
    best_c = 1.0
    best_val_f1 = -1.0
    for c_cand in (0.5, 1.0, 2.0, 4.0):
        candidate_pipe = build_pipeline(c_value=c_cand)
        candidate_pipe.fit(train_df["message"].tolist(), train_df["label"].tolist())
        val_preds = candidate_pipe.predict(val_df["message"].tolist())
        val_f1 = float(f1_score(val_df["label"].tolist(), val_preds, average="macro", zero_division=0))
        if val_f1 > best_val_f1:
            best_val_f1 = val_f1
            best_c = c_cand

    # Refit final model on Train + Validation using best_c, keeping Test untouched
    train_val_df = pd.concat([train_df, val_df], ignore_index=True)
    final_model = build_pipeline(c_value=best_c)
    final_model.fit(train_val_df["message"].tolist(), train_val_df["label"].tolist())

    joblib.dump(final_model, MODEL_PATH)

    metadata = {
        "model_name": "TF-IDF (Word + Char) + Logistic Regression",
        "model_version": MODEL_VERSION,
        "trained_at_utc": datetime.now(timezone.utc).isoformat(),
        "dataset_path": "dataset/telugushield_dataset.csv",
        "dataset_size": int(len(df)),
        "splits": {
            "train": int(len(train_df)),
            "validation": int(len(val_df)),
            "test": int(len(test_df)),
        },
        "best_regularization_C": best_c,
        "validation_macro_f1": round(best_val_f1, 4),
        "supported_languages": ["Telugu", "Roman Telugu", "English", "Mixed"],
        "classes": final_model.classes_.tolist(),
        "limitations": [
            "Trained on a starter dataset of 240 manually authored synthetic examples.",
            "Classifier scores represent softmax/logistic scores, not calibrated real-world fraud probabilities.",
            "Heuristic language detector is rule-based rather than a learned language ID model.",
        ],
    }
    METADATA_PATH.write_text(json.dumps(metadata, indent=2, ensure_ascii=False), encoding="utf-8")

    eval_report = evaluate_model(MODEL_PATH, TEST_SPLIT_PATH)
    print(f"Model saved to {MODEL_PATH} (best C={best_c}, val Macro F1={best_val_f1:.4f})")
    print(
        f"Test Accuracy={eval_report['overall']['accuracy']:.4f}, "
        f"Test Macro F1={eval_report['overall']['macro_f1']:.4f}, "
        f"SCAM Recall={eval_report['overall']['scam_recall']:.4f}"
    )
    return {"metadata": metadata, "evaluation": eval_report}


if __name__ == "__main__":
    train_and_save()
