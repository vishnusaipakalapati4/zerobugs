"""
Model evaluation module for TeluguShield.
Evaluates a trained model artifact on the held-out test split and writes
models/evaluation_report.json.
"""

import json
from pathlib import Path
import joblib
import pandas as pd
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "telugushield_model.joblib"
TEST_SPLIT_PATH = BASE_DIR / "models" / "test_split.csv"
EVAL_REPORT_PATH = BASE_DIR / "models" / "evaluation_report.json"

LABELS = ["SAFE", "SUSPICIOUS", "SCAM"]
LANGUAGES = ["Telugu", "Roman Telugu", "English", "Mixed"]


def evaluate_model(model_path: Path = MODEL_PATH, test_csv_path: Path = TEST_SPLIT_PATH) -> dict:
    if not model_path.exists():
        raise FileNotFoundError(f"Trained model not found at {model_path}. Run train.py first.")
    if not test_csv_path.exists():
        raise FileNotFoundError(f"Held-out test split not found at {test_csv_path}. Run train.py first.")

    model = joblib.load(model_path)
    test_df = pd.read_csv(test_csv_path)

    X_test = test_df["message"].tolist()
    y_true = test_df["label"].tolist()
    y_pred = model.predict(X_test)

    acc = float(accuracy_score(y_true, y_pred))
    macro_p = float(precision_score(y_true, y_pred, average="macro", zero_division=0))
    macro_r = float(recall_score(y_true, y_pred, average="macro", zero_division=0))
    macro_f1 = float(f1_score(y_true, y_pred, average="macro", zero_division=0))

    cls_report = classification_report(y_true, y_pred, labels=LABELS, output_dict=True, zero_division=0)
    cm = confusion_matrix(y_true, y_pred, labels=LABELS).tolist()

    per_class = {
        lbl: {
            "precision": round(float(cls_report[lbl]["precision"]), 4),
            "recall": round(float(cls_report[lbl]["recall"]), 4),
            "f1_score": round(float(cls_report[lbl]["f1-score"]), 4),
            "support": int(cls_report[lbl]["support"]),
        }
        for lbl in LABELS
    }

    language_metrics = {}
    for lang in LANGUAGES:
        sub = test_df[test_df["language"] == lang]
        if len(sub) == 0:
            continue
        sub_true = sub["label"].tolist()
        sub_pred = model.predict(sub["message"].tolist())
        sub_report = classification_report(sub_true, sub_pred, labels=LABELS, output_dict=True, zero_division=0)
        language_metrics[lang] = {
            "support": int(len(sub)),
            "accuracy": round(float(accuracy_score(sub_true, sub_pred)), 4),
            "macro_f1": round(float(f1_score(sub_true, sub_pred, average="macro", zero_division=0)), 4),
            "scam_recall": round(float(sub_report["SCAM"]["recall"]), 4),
        }

    report = {
        "evaluation_status": "preliminary_synthetic_starter_dataset",
        "test_samples": int(len(test_df)),
        "overall": {
            "accuracy": round(acc, 4),
            "macro_precision": round(macro_p, 4),
            "macro_recall": round(macro_r, 4),
            "macro_f1": round(macro_f1, 4),
            "scam_recall": round(float(cls_report["SCAM"]["recall"]), 4),
        },
        "per_class": per_class,
        "confusion_matrix": {
            "labels": LABELS,
            "matrix": cm,
        },
        "language_wise": language_metrics,
        "limitations": (
            "Evaluated on a small held-out split of manually authored synthetic starter examples. "
            "Scores are preliminary and should not be interpreted as production-scale generalization."
        ),
    }

    EVAL_REPORT_PATH.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    return report


if __name__ == "__main__":
    results = evaluate_model()
    print(json.dumps(results, indent=2, ensure_ascii=False))
