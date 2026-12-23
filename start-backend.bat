@echo off
echo Starting TeluguShield FastAPI ML Backend on http://localhost:8000 ...
cd /d "%~dp0ml-backend"
if not exist "models\telugushield_model.joblib" (
  echo Model not found. Training starter model first...
  ".venv\Scripts\python.exe" train.py
)
".venv\Scripts\python.exe" -m uvicorn app:app --host 0.0.0.0 --port 8000 --reload
