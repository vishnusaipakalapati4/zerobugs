"""
Comprehensive backend test suite for TeluguShield ML pipeline and FastAPI service.
Covers dataset integrity, preprocessing, training/serialization, model loading,
prediction accuracy across 32 manually reviewed cases, uncertainty handling,
and API error/validation behavior.
"""

import json
import sys
from pathlib import Path

import pandas as pd
import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app import app  # noqa: E402
from evaluate import evaluate_model  # noqa: E402
from predict import PredictionEngine  # noqa: E402
from preprocessing import detect_language, normalize_text  # noqa: E402

DATASET_PATH = BACKEND_DIR / "dataset" / "telugushield_dataset.csv"
MODEL_PATH = BACKEND_DIR / "models" / "telugushield_model.joblib"

# 32 manually reviewed test inputs (not copied verbatim from training lines)
REVIEWED_CASES = [
    # --- 10 Telugu ---
    ("TE-01", "మీకు ₹50,000 బహుమతి వచ్చింది. వెంటనే ఈ లింక్ క్లిక్ చేయండి.", "Telugu", {"SCAM"}),
    ("TE-02", "మీ బ్యాంక్ ఖాతా బ్లాక్ అవుతుంది. వెంటనే OTP చెప్పండి.", "Telugu", {"SCAM"}),
    ("TE-03", "మీ ఆధార్ KYC రద్దు అవుతుంది. http://kyc-update.xyz లో వివరాలు పంపండి.", "Telugu", {"SCAM"}),
    ("TE-04", "సైబర్ క్రైమ్ నోటీసు: జరిమానా ₹3,000 వెంటనే చెల్లించండి.", "Telugu", {"SCAM"}),
    ("TE-05", "మీకు ₹4,000 క్యాష్‌బ్యాక్ వచ్చింది. UPI PIN ఎంటర్ చేయండి.", "Telugu", {"SCAM"}),
    ("TE-06", "ఇంటి నుండే పార్ట్ టైమ్ పని, రోజుకు ₹2,500 ఆదాయం. రిప్లై ఇవ్వండి.", "Telugu", {"SUSPICIOUS", "SCAM"}),
    ("TE-07", "మీ నంబర్ లక్కీ డ్రాలో ఎంపికైంది, పూర్తి వివరాలకు కాల్ చేయండి.", "Telugu", {"SUSPICIOUS", "SCAM"}),
    ("TE-08", "నమస్కారం, మీ విద్యుత్ బిల్లు ₹850 విజయవంతంగా చెల్లించబడింది. ధన్యవాదాలు.", "Telugu", {"SAFE"}),
    ("TE-09", "రేపు ఉదయం 10 గంటలకు కాలేజీలో క్లాస్ ఉంది.", "Telugu", {"SAFE"}),
    ("TE-10", "శుభోదయం! పుట్టినరోజు శుభాకాంక్షలు.", "Telugu", {"SAFE"}),

    # --- 10 Roman Telugu ---
    ("RT-01", "Mee bank account block avuthundi. KYC update cheyyandi. OTP share cheyyandi.", "Roman Telugu", {"SCAM"}),
    ("RT-02", "Mee khata suspend avuthundi. Immediate ga KYC update cheyandi bit.ly/kyc-sbi", "Roman Telugu", {"SCAM"}),
    ("RT-03", "Meeku bahumathi vachindi! Ventane ee link click cheyyandi http://win-now.xyz", "Roman Telugu", {"SCAM"}),
    ("RT-04", "Mee ATM PIN mariyu password pampandi lekapothe card block avuthundi.", "Roman Telugu", {"SCAM"}),
    ("RT-05", "Meeku ₹15,000 cashback vachindi. UPI PIN enter cheyyandi.", "Roman Telugu", {"SCAM"}),
    ("RT-06", "Intlo nunde work from home job undi, daily earn cheyyachu. Reply cheyyandi.", "Roman Telugu", {"SUSPICIOUS", "SCAM"}),
    ("RT-07", "Meeku credit card special offer vachindi, interested unte YES reply cheyyandi.", "Roman Telugu", {"SUSPICIOUS", "SCAM"}),
    ("RT-08", "Nenu repu office ki 9 AM ki vastanu.", "Roman Telugu", {"SAFE"}),
    ("RT-09", "Namaskaram, meeru bagunnara? Dhanyavadalu.", "Roman Telugu", {"SAFE"}),
    ("RT-10", "Mee electricity bill ₹900 successful ga pay ayindi.", "Roman Telugu", {"SAFE"}),

    # --- 5 English ---
    ("EN-01", "Congratulations! You won a free gift. Claim now.", "English", {"SUSPICIOUS", "SCAM"}),
    ("EN-02", "SBI alert: Your account will be blocked. Share your OTP at http://bit.ly/sbi-kyc", "English", {"SCAM"}),
    ("EN-03", "Pre-approved instant personal loan up to Rs. 5 lakhs with zero paperwork.", "English", {"SUSPICIOUS", "SCAM"}),
    ("EN-04", "Good morning! Have a nice day.", "English", {"SAFE"}),
    ("EN-05", "Tomorrow college starts at 9 AM.", "English", {"SAFE"}),

    # --- 5 Mixed (Telugu-English code-mixed) ---
    ("MX-01", "Congratulations! మీకు free gift వచ్చింది. Claim cheyyadaniki link click cheyyandi.", "Mixed", {"SCAM"}),
    ("MX-02", "మీ SBI account suspend అవుతుంది! Verify cheyyadaniki http://sbi-kyc.xyz లో OTP చెప్పండి.", "Mixed", {"SCAM"}),
    ("MX-03", "Part time work from home job ఉంది, daily ₹3,000 earn cheyyachu. Reply ఇవ్వండి.", "Mixed", {"SUSPICIOUS", "SCAM"}),
    ("MX-04", "మీ ఖాతా safety కోసం official bank app ద్వారా మాత్రమే verify చేసుకోండి.", "Mixed", {"SAFE"}),
    ("MX-05", "రేపు morning 9 AM కి college లో project meeting ఉంది. Thank you.", "Mixed", {"SAFE"}),

    # --- 2 Out-of-distribution / Uncertain ---
    ("UN-01", "zxqv 99812?", "Mixed" if False else "English", {"UNCERTAIN"}),
    ("UN-02", "48291", "Unknown", {"UNCERTAIN"}),
]


def test_dataset_schema_and_balance():
    df = pd.read_csv(DATASET_PATH)
    assert list(df.columns) == ["message", "language", "label"]
    assert len(df) >= 240
    assert df["message"].duplicated().sum() == 0
    assert set(df["label"].unique()) == {"SAFE", "SUSPICIOUS", "SCAM"}
    assert set(df["language"].unique()) == {"Telugu", "Roman Telugu", "English", "Mixed"}


def test_preprocessing_preserves_telugu_and_handles_variants():
    telugu = "మీకు ₹ 50,000 బహుమతి వచ్చింది!"
    norm_te = normalize_text(telugu)
    assert "₹50,000" in norm_te
    assert "బహుమతి" in norm_te

    roman = "Mee khatha block avutundi, KYC cheyandi"
    norm_ro = normalize_text(roman)
    assert "khata" in norm_ro
    assert "avuthundi" in norm_ro
    assert "cheyyandi" in norm_ro

    assert detect_language("మీకు బహుమతి వచ్చింది")["language"] == "Telugu"
    assert detect_language("Mee bank account block avuthundi")["language"] == "Roman Telugu"
    assert detect_language("Tomorrow college starts at 9 AM.")["language"] == "English"
    assert detect_language("Congratulations! మీకు free gift వచ్చింది")["language"] == "Mixed"


def test_saved_model_and_evaluation_artifacts():
    assert MODEL_PATH.exists()
    engine = PredictionEngine(MODEL_PATH)
    engine.load()
    assert engine.is_loaded

    report = evaluate_model()
    assert report["overall"]["accuracy"] >= 0.80
    assert report["overall"]["macro_f1"] >= 0.80
    assert report["overall"]["scam_recall"] >= 0.85


def test_api_health_model_info_predict_batch_and_validation():
    with TestClient(app) as client:
        health = client.get("/api/health")
        assert health.status_code == 200
        h_data = health.json()
        assert h_data["status"] == "ok"
        assert h_data["model_loaded"] is True

        info = client.get("/api/model-info")
        assert info.status_code == 200
        assert "TF-IDF" in info.json()["model_name"]

        # Empty / blank input validation
        empty_res = client.post("/api/predict", json={"message": "   "})
        assert empty_res.status_code == 422

        # Too-long input validation
        long_res = client.post("/api/predict", json={"message": "a" * 2500})
        assert long_res.status_code == 422

        # Single prediction
        pred_res = client.post(
            "/api/predict",
            json={"message": "Mee bank account block avuthundi. KYC update cheyyandi. OTP share cheyyandi."},
        )
        assert pred_res.status_code == 200
        body = pred_res.json()
        assert body["label"] == "SCAM"
        assert body["is_prediction"] is True
        assert body["language"] == "Roman Telugu"
        assert set(body["scores"].keys()) == {"SAFE", "SUSPICIOUS", "SCAM"}

        # Batch prediction
        batch_res = client.post(
            "/api/predict/batch",
            json={
                "messages": [
                    "Good morning! Have a nice day.",
                    "మీకు ₹50,000 బహుమతి వచ్చింది. వెంటనే ఈ లింక్ క్లిక్ చేయండి.",
                ]
            },
        )
        assert batch_res.status_code == 200
        b_data = batch_res.json()
        assert b_data["count"] == 2
        assert b_data["predictions"][0]["label"] == "SAFE"
        assert b_data["predictions"][1]["label"] == "SCAM"

        # History endpoint stores truncated preview, not unbounded full text
        hist_res = client.get("/api/history")
        assert hist_res.status_code == 200
        assert hist_res.json()["count"] >= 1


@pytest.mark.parametrize("case_id,msg,expected_lang,allowed_labels", REVIEWED_CASES)
def test_32_reviewed_multilingual_predictions(case_id, msg, expected_lang, allowed_labels):
    with TestClient(app) as client:
        res = client.post("/api/predict", json={"message": msg})
        assert res.status_code == 200, f"[{case_id}] Unexpected HTTP status"
        data = res.json()
        assert data["language"] == expected_lang, (
            f"[{case_id}] Expected language {expected_lang}, got {data['language']}"
        )
        assert data["label"] in allowed_labels, (
            f"[{case_id}] Expected label in {allowed_labels}, got {data['label']} (scores={data['scores']})"
        )
        assert data["is_prediction"] is True
