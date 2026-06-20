"""
FastAPI Backend — Early Breast Cancer Risk Predictor
Serves both the REST API and the frontend static files.
"""

from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
import os, sys

sys.path.insert(0, os.path.dirname(__file__))
from ml_models import fna_model, symptoms_model

app = FastAPI(title="Early Breast Cancer Risk Predictor", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

FRONTEND_DIR = os.path.join(os.path.dirname(__file__), "..", "frontend")

# ── Pydantic Schemas ──────────────────────────────────────────

class FamilyHistory(BaseModel):
    first_degree: bool = False
    second_degree: bool = False
    brca_gene: bool = False
    ovarian_cancer_family: bool = False

class Lifestyle(BaseModel):
    alcohol: bool = False
    smoking: bool = False
    obesity: bool = False
    sedentary: bool = False
    hrt: bool = False
    oral_contraceptives: bool = False

class MedicalHistory(BaseModel):
    prev_breast_cancer: bool = False
    atypical_hyperplasia: bool = False
    radiation_exposure: bool = False
    dense_breasts: bool = False
    early_menstruation: bool = False
    late_menopause: bool = False
    no_children: bool = False

class Symptoms(BaseModel):
    lump: bool = False
    nipple_discharge: bool = False
    skin_changes: bool = False
    nipple_inversion: bool = False
    breast_pain: bool = False
    size_change: bool = False
    axillary_lump: bool = False

class SymptomsRequest(BaseModel):
    age_group: str = "under_20"
    family_history: FamilyHistory = FamilyHistory()
    lifestyle: Lifestyle = Lifestyle()
    medical_history: MedicalHistory = MedicalHistory()
    symptoms: Symptoms = Symptoms()

class FNARequest(BaseModel):
    features: List[float]  # 30 features from Wisconsin dataset

# ── API Routes ────────────────────────────────────────────────

@app.get("/api/health")
def health():
    return {"status": "ok", "message": "Early Breast Cancer Risk Predictor API"}

@app.post("/api/predict/symptoms")
def predict_symptoms(req: SymptomsRequest):
    try:
        payload = {
            "age_group": req.age_group,
            "family_history": req.family_history.model_dump(),
            "lifestyle": req.lifestyle.model_dump(),
            "medical_history": req.medical_history.model_dump(),
            "symptoms": req.symptoms.model_dump(),
        }
        result = symptoms_model.predict(payload)
        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/predict/fna")
def predict_fna(req: FNARequest):
    try:
        if len(req.features) != 30:
            raise HTTPException(status_code=400, detail="Exactly 30 features required")
        result = fna_model.predict(req.features)
        return JSONResponse(content=result)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/sample-fna/benign")
def sample_fna_benign():
    """Return sample benign FNA values for demo"""
    return {"features": [
        13.54, 14.36, 87.46, 566.3, 0.09779, 0.08129, 0.06664, 0.04781,
        0.1885, 0.05766, 0.2699, 0.7886, 2.058, 23.56, 0.008462, 0.0146,
        0.02387, 0.01315, 0.0198, 0.0023, 15.11, 19.26, 99.7, 711.2,
        0.144, 0.1773, 0.239, 0.1288, 0.2977, 0.07259
    ]}

@app.get("/api/sample-fna/malignant")
def sample_fna_malignant():
    """Return sample malignant FNA values for demo"""
    return {"features": [
        20.57, 17.77, 132.9, 1326.0, 0.08474, 0.07864, 0.0869, 0.07017,
        0.1812, 0.05667, 0.5435, 0.7339, 3.398, 74.08, 0.005225, 0.01308,
        0.01860, 0.0134, 0.01389, 0.003532, 24.99, 23.41, 158.8, 1956.0,
        0.1238, 0.1866, 0.2416, 0.186, 0.275, 0.08902
    ]}

# ── Serve Frontend ────────────────────────────────────────────

app.mount("/static", StaticFiles(directory=os.path.join(FRONTEND_DIR, "static")), name="static")

@app.get("/")
def serve_index():
    return FileResponse(os.path.join(FRONTEND_DIR, "index.html"))

@app.get("/{path:path}")
def serve_pages(path: str):
    full = os.path.join(FRONTEND_DIR, path)
    if os.path.isfile(full):
        return FileResponse(full)
    return FileResponse(os.path.join(FRONTEND_DIR, "index.html"))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
