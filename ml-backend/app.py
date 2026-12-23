"""
FastAPI backend for TeluguShield ML-powered scam message detection.
"""

import hashlib
import json
import sys
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import List

from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field, field_validator

BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from predict import PredictionEngine  # noqa: E402

STORAGE_DIR = BASE_DIR / "storage"
HISTORY_PATH = STORAGE_DIR / "history.json"
MAX_HISTORY_RECORDS = 100
MAX_REQUEST_BYTES = 32 * 1024  # 32 KB request size limit

engine = PredictionEngine()


def _read_history() -> list[dict]:
    if not HISTORY_PATH.exists():
        return []
    try:
        data = json.loads(HISTORY_PATH.read_text(encoding="utf-8"))
        return data if isinstance(data, list) else []
    except (json.JSONDecodeError, OSError):
        return []


def _append_sanitized_history(message: str, prediction: dict) -> None:
    """
    Persist privacy-safe prediction summary to local JSON storage.
    Does not store complete private messages by default.
    """
    STORAGE_DIR.mkdir(parents=True, exist_ok=True)
    digest = hashlib.sha256(message.encode("utf-8")).hexdigest()[:12]
    compact = " ".join(message.split())
    preview = compact[:44] + ("..." if len(compact) > 44 else "")

    record = {
        "id": f"srv-{int(datetime.now(timezone.utc).timestamp() * 1000)}-{digest[:6]}",
        "message_hash": digest,
        "message_preview": preview,
        "label": prediction["label"],
        "risk_level": prediction["risk_level"],
        "language": prediction["language"],
        "scores": prediction["scores"],
        "is_uncertain": prediction["is_uncertain"],
        "processing_time_ms": prediction["processing_time_ms"],
        "model_version": prediction["model_version"],
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }

    existing = _read_history()
    updated = [record, *existing][:MAX_HISTORY_RECORDS]
    HISTORY_PATH.write_text(json.dumps(updated, indent=2, ensure_ascii=False), encoding="utf-8")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    STORAGE_DIR.mkdir(parents=True, exist_ok=True)
    if not HISTORY_PATH.exists():
        HISTORY_PATH.write_text("[]", encoding="utf-8")
    try:
        engine.load()
    except FileNotFoundError:
        # Health endpoint will accurately report model_loaded: false
        pass
    yield


app = FastAPI(
    title="TeluguShield ML API",
    description=(
        "CPU-friendly multilingual TF-IDF + Logistic Regression API for Telugu, "
        "Roman Telugu, English, and Telugu-English code-mixed scam message classification."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Accept"],
)


@app.middleware("http")
async def enforce_request_size_limit(request: Request, call_next):
    content_length = request.headers.get("content-length")
    if content_length:
        try:
            if int(content_length) > MAX_REQUEST_BYTES:
                return JSONResponse(
                    status_code=413,
                    content={"detail": f"Request body exceeds {MAX_REQUEST_BYTES} byte limit."},
                )
        except ValueError:
            pass
    return await call_next(request)


class PredictRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000, description="Text message to classify")

    @field_validator("message")
    @classmethod
    def must_not_be_blank(cls, value: str) -> str:
        if not value or not value.strip():
            raise ValueError("Message cannot be blank or whitespace only.")
        return value.strip()


class BatchPredictRequest(BaseModel):
    messages: List[str] = Field(..., min_length=1, max_length=25)

    @field_validator("messages")
    @classmethod
    def validate_items(cls, items: List[str]) -> List[str]:
        cleaned = []
        for idx, item in enumerate(items):
            if not isinstance(item, str) or not item.strip():
                raise ValueError(f"Message at index {idx} cannot be empty.")
            if len(item) > 2000:
                raise ValueError(f"Message at index {idx} exceeds 2000 characters.")
            cleaned.append(item.strip())
        return cleaned


@app.get("/api/health")
def health_check():
    return {
        "status": "ok" if engine.is_loaded else "degraded",
        "model_loaded": engine.is_loaded,
        "model_version": engine.metadata.get("model_version", "unloaded"),
        "dataset_size": engine.metadata.get("dataset_size", 0),
    }


@app.post("/api/predict")
def predict_single(payload: PredictRequest):
    if not engine.is_loaded:
        raise HTTPException(
            status_code=503,
            detail="ML model is not loaded. Run train.py to build models/telugushield_model.joblib.",
        )

    try:
        result = engine.predict(payload.message)
        _append_sanitized_history(payload.message, result)
        return result
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail="Prediction failed.") from exc


@app.post("/api/predict/batch")
def predict_batch(payload: BatchPredictRequest):
    if not engine.is_loaded:
        raise HTTPException(status_code=503, detail="ML model is not loaded.")

    predictions = [engine.predict(msg) for msg in payload.messages]
    total_ms = round(sum(p["processing_time_ms"] for p in predictions), 2)
    return {
        "count": len(predictions),
        "total_processing_time_ms": total_ms,
        "predictions": predictions,
    }


@app.get("/api/model-info")
def model_info():
    if not engine.is_loaded:
        raise HTTPException(status_code=503, detail="ML model is not loaded.")

    return {
        "model_name": engine.metadata.get("model_name", "TF-IDF + Logistic Regression"),
        "model_version": engine.metadata.get("model_version", "1.0.0"),
        "training_date": engine.metadata.get("trained_at_utc"),
        "dataset_size": engine.metadata.get("dataset_size"),
        "splits": engine.metadata.get("splits"),
        "supported_languages": engine.metadata.get("supported_languages", []),
        "classes": engine.metadata.get("classes", []),
        "evaluation_metrics": engine.eval_report,
        "model_limitations": engine.metadata.get("limitations", []),
    }


@app.get("/api/history")
def get_history(limit: int = Query(default=25, ge=1, le=100)):
    records = _read_history()
    return {
        "count": min(len(records), limit),
        "privacy_note": "Only message hashes and truncated previews are stored on the server by default.",
        "items": records[:limit],
    }
