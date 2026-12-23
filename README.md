# TeluguShield

**Understand the message. Detect the scam. Stay protected.**

ML-powered scam message detection prototype for **Telugu Unicode**, **Roman Telugu**, **English**, and **Telugu-English code-mixed** messages.

## Architecture

- **Frontend (`src/`)**: React + Vite + Tailwind CSS + Recharts + Framer Motion (`http://localhost:5173`)
- **ML Backend (`ml-backend/`)**: Python + FastAPI + Scikit-learn (Word & Character TF-IDF + Logistic Regression) (`http://localhost:8000`, Swagger docs at `http://localhost:8000/docs`)
- **Dataset (`ml-backend/dataset/telugushield_dataset.csv`)**: 240 manually authored synthetic starter examples balanced across `SAFE`, `SUSPICIOUS`, and `SCAM` and all 4 language formats.

---

## Windows Setup & Run Instructions

### 1. Backend Installation

```powershell
python -m venv ml-backend\.venv --system-site-packages
ml-backend\.venv\Scripts\python.exe -m pip install -r ml-backend\requirements.txt
```

### 2. Dataset Preparation

```powershell
ml-backend\.venv\Scripts\python.exe ml-backend\dataset\build_dataset.py
```

### 3. Model Training & Evaluation

```powershell
ml-backend\.venv\Scripts\python.exe ml-backend\train.py
ml-backend\.venv\Scripts\python.exe ml-backend\evaluate.py
```

### 4. Start FastAPI Backend (`http://localhost:8000`)

```powershell
ml-backend\.venv\Scripts\python.exe -m uvicorn app:app --app-dir ml-backend --host 0.0.0.0 --port 8000 --reload
```
Or double-click `start-backend.bat`.

### 5. Start React Frontend (`http://localhost:5173`)

```powershell
npm install
npm run dev
```
Or double-click `start-frontend.bat`.

### 6. Run Tests

```powershell
# Backend ML & FastAPI tests
ml-backend\.venv\Scripts\python.exe -m pytest ml-backend\tests\test_backend.py -v

# Frontend API integration tests
npm test
```

## Important Limitations

- The starter dataset consists of 240 manually authored synthetic examples, not live collected SMS/WhatsApp traffic.
- Classifier scores are uncalibrated Logistic Regression outputs, not validated real-world fraud probabilities.
- TeluguShield analyzes only messages explicitly submitted by users and does not monitor SMS or WhatsApp automatically.
