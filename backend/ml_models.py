"""
ML Models for Breast Cancer Risk Prediction
- Symptoms Model: Evidence-based weighted scoring
- FNA Model: Random Forest trained on Wisconsin Breast Cancer Dataset
"""

import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
import warnings
warnings.filterwarnings("ignore")

# ─────────────────────────────────────────────
# FNA MODEL (Wisconsin Dataset)
# ─────────────────────────────────────────────

class FNAModel:
    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.feature_names = []
        self.train()

    def train(self):
        data = load_breast_cancer()
        X, y = data.data, data.target
        # target: 1=benign, 0=malignant → flip so 1=malignant
        y = 1 - y
        self.feature_names = list(data.feature_names)

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        self.scaler.fit(X_train)
        X_train_s = self.scaler.transform(X_train)
        X_test_s  = self.scaler.transform(X_test)

        self.model = RandomForestClassifier(
            n_estimators=200, max_depth=10, random_state=42, n_jobs=-1
        )
        self.model.fit(X_train_s, y_train)
        acc = self.model.score(X_test_s, y_test)
        print(f"[FNA Model] Accuracy: {acc:.4f}")

    def predict(self, features: list) -> dict:
        arr = np.array(features, dtype=float).reshape(1, -1)
        arr_s = self.scaler.transform(arr)
        pred = self.model.predict(arr_s)[0]
        proba = self.model.predict_proba(arr_s)[0]
        malignant_prob = float(proba[1])

        importances = self.model.feature_importances_
        feat_impact = sorted(
            zip(self.feature_names, importances),
            key=lambda x: x[1], reverse=True
        )[:8]

        if malignant_prob < 0.3:
            severity = "Low"
            severity_score = int(malignant_prob * 100)
        elif malignant_prob < 0.6:
            severity = "Moderate"
            severity_score = int(malignant_prob * 100)
        else:
            severity = "High"
            severity_score = int(malignant_prob * 100)

        # Generate user-friendly feature explanations
        explanations = []
        top_features = feat_impact[:4]
        for fname, importance in top_features:
            level = "elevated" if importance > 0.08 else "notable"
            label = fname.replace(" (mean)", "").replace(" (worst)", " (peak)").replace(" (se)", " (variation)")
            explanations.append(f"{label.title()} is {level} — contributing {importance*100:.1f}% to the prediction")

        return {
            "prediction": "Malignant" if pred == 1 else "Benign",
            "is_malignant": bool(pred == 1),
            "malignant_probability": round(malignant_prob * 100, 1),
            "benign_probability": round((1 - malignant_prob) * 100, 1),
            "severity": severity,
            "severity_score": severity_score,
            "feature_impacts": [
                {"name": n.replace("mean","avg").title(), "importance": round(float(v)*100, 2)}
                for n, v in feat_impact
            ],
            "explanations": explanations,
            "routine_suggestions": _get_routine_suggestions(pred == 1, severity)
        }


# ─────────────────────────────────────────────
# SYMPTOMS MODEL (Evidence-Based Scoring)
# ─────────────────────────────────────────────

class SymptomsModel:
    """
    Evidence-based weighted risk scoring.
    Weights derived from clinical literature on breast cancer risk factors.
    """

    AGE_WEIGHTS = {
        "under_20": 1, "20_29": 2, "30_39": 4,
        "40_49": 8, "50_59": 10, "60_plus": 9
    }

    def predict(self, data: dict) -> dict:
        score = 0
        max_score = 100
        factors = []

        # --- Age ---
        age_w = self.AGE_WEIGHTS.get(data.get("age_group", "under_20"), 1)
        score += age_w
        if age_w >= 8:
            factors.append({"factor": "Age Group", "impact": "High", "detail": "Risk increases significantly after age 40"})
        elif age_w >= 4:
            factors.append({"factor": "Age Group", "impact": "Moderate", "detail": "Moderate age-related risk"})

        # --- Family History ---
        fam = data.get("family_history", {})
        if fam.get("first_degree"):
            score += 20
            factors.append({"factor": "First-degree family history", "impact": "High", "detail": "Having a mother, sister, or daughter with breast cancer doubles the risk"})
        if fam.get("second_degree"):
            score += 8
            factors.append({"factor": "Second-degree family history", "impact": "Moderate", "detail": "Grandparent or aunt with breast cancer increases risk"})
        if fam.get("brca_gene"):
            score += 25
            factors.append({"factor": "BRCA gene mutation", "impact": "Very High", "detail": "BRCA1/2 mutations carry 45–85% lifetime breast cancer risk"})
        if fam.get("ovarian_cancer_family"):
            score += 10
            factors.append({"factor": "Family history of ovarian cancer", "impact": "High", "detail": "Associated with BRCA gene mutations"})

        # --- Lifestyle ---
        life = data.get("lifestyle", {})
        if life.get("alcohol"):
            score += 6
            factors.append({"factor": "Alcohol consumption", "impact": "Moderate", "detail": "Alcohol increases estrogen levels and breast cancer risk"})
        if life.get("smoking"):
            score += 5
            factors.append({"factor": "Smoking", "impact": "Moderate", "detail": "Linked to increased risk, especially before first pregnancy"})
        if life.get("obesity"):
            score += 7
            factors.append({"factor": "Obesity / Overweight", "impact": "Moderate", "detail": "Excess fat tissue raises estrogen levels post-menopause"})
        if life.get("sedentary"):
            score += 4
            factors.append({"factor": "Sedentary lifestyle", "impact": "Low-Moderate", "detail": "Physical inactivity is associated with higher risk"})
        if life.get("hrt"):
            score += 8
            factors.append({"factor": "Hormone Replacement Therapy", "impact": "High", "detail": "Long-term HRT use raises breast cancer risk by 26%"})
        if life.get("oral_contraceptives"):
            score += 3
            factors.append({"factor": "Oral contraceptives", "impact": "Low", "detail": "Slight increase in risk, returns to normal after stopping"})

        # --- Medical History ---
        med = data.get("medical_history", {})
        if med.get("prev_breast_cancer"):
            score += 25
            factors.append({"factor": "Previous breast cancer", "impact": "Very High", "detail": "History of breast cancer significantly increases recurrence risk"})
        if med.get("atypical_hyperplasia"):
            score += 12
            factors.append({"factor": "Atypical hyperplasia", "impact": "High", "detail": "Abnormal cell growth raises risk 4-5 times"})
        if med.get("radiation_exposure"):
            score += 10
            factors.append({"factor": "Chest radiation history", "impact": "High", "detail": "Radiation therapy to chest before age 30 increases risk"})
        if med.get("dense_breasts"):
            score += 6
            factors.append({"factor": "Dense breast tissue", "impact": "Moderate", "detail": "Dense breasts have more glandular tissue and higher risk"})
        if med.get("early_menstruation"):
            score += 3
            factors.append({"factor": "Early menstruation (before 12)", "impact": "Low", "detail": "Longer estrogen exposure slightly increases risk"})
        if med.get("late_menopause"):
            score += 3
            factors.append({"factor": "Late menopause (after 55)", "impact": "Low", "detail": "Extended hormone exposure over lifetime"})
        if med.get("no_children"):
            score += 3
            factors.append({"factor": "No children / Late first pregnancy", "impact": "Low", "detail": "Nulliparity slightly increases risk"})

        # --- Symptoms ---
        symp = data.get("symptoms", {})
        if symp.get("lump"):
            score += 15
            factors.append({"factor": "Breast lump", "impact": "Very High", "detail": "A new or changing lump is the most common symptom of breast cancer — immediate medical evaluation recommended"})
        if symp.get("nipple_discharge"):
            score += 10
            factors.append({"factor": "Nipple discharge", "impact": "High", "detail": "Spontaneous nipple discharge, especially bloody, warrants investigation"})
        if symp.get("skin_changes"):
            score += 8
            factors.append({"factor": "Skin changes (dimpling/thickening)", "impact": "High", "detail": "Peau d'orange skin or dimpling may indicate inflammatory breast cancer"})
        if symp.get("nipple_inversion"):
            score += 7
            factors.append({"factor": "Nipple inversion", "impact": "Moderate-High", "detail": "New nipple retraction can be a warning sign"})
        if symp.get("breast_pain"):
            score += 4
            factors.append({"factor": "Persistent breast pain", "impact": "Moderate", "detail": "Most breast pain is benign, but persistent pain should be evaluated"})
        if symp.get("size_change"):
            score += 5
            factors.append({"factor": "Unexplained size/shape change", "impact": "Moderate", "detail": "Asymmetrical changes should be assessed by a doctor"})
        if symp.get("axillary_lump"):
            score += 12
            factors.append({"factor": "Armpit lump", "impact": "High", "detail": "Enlarged lymph nodes in the axilla can indicate spread"})

        # Cap score at 100
        score = min(score, 100)

        # Determine risk level
        if score < 20:
            risk_level = "Low"
            risk_color = "green"
            summary = "Your risk profile suggests a low likelihood of breast cancer at this time. Continue regular self-exams and routine check-ups."
        elif score < 50:
            risk_level = "Medium"
            risk_color = "orange"
            summary = "Your risk profile indicates several moderate risk factors. We strongly recommend discussing these with a healthcare provider and scheduling a mammogram if eligible."
        else:
            risk_level = "High"
            risk_color = "red"
            summary = "Your risk profile indicates significant risk factors. Please consult a healthcare professional promptly for clinical evaluation and appropriate screening."

        recommendations = _get_symptom_recommendations(risk_level, factors)

        return {
            "risk_level": risk_level,
            "risk_score": score,
            "risk_color": risk_color,
            "summary": summary,
            "contributing_factors": factors,
            "recommendations": recommendations
        }


def _get_routine_suggestions(is_malignant: bool, severity: str) -> list:
    base = [
        "Maintain a balanced diet rich in fruits, vegetables, and whole grains",
        "Exercise for at least 30 minutes, 5 days per week",
        "Limit alcohol consumption to less than 1 drink per day",
        "Maintain a healthy body weight (BMI 18.5–24.9)",
        "Perform monthly breast self-examinations",
        "Schedule annual screening mammograms if age 40+",
        "Get adequate sleep (7–9 hours per night)",
        "Manage stress through yoga, meditation, or mindfulness"
    ]
    if is_malignant or severity == "High":
        return [
            "⚠️ Seek immediate medical consultation — do not delay",
            "Request a biopsy or further diagnostic imaging",
            "Ask your doctor about genetic counseling (BRCA testing)",
        ] + base[:4]
    elif severity == "Moderate":
        return [
            "Schedule a follow-up appointment with your doctor within 2 weeks",
            "Request a diagnostic ultrasound or mammogram",
        ] + base
    else:
        return base


def _get_symptom_recommendations(risk_level: str, factors: list) -> list:
    base_recs = [
        "Perform monthly breast self-examinations (7–10 days after menstrual period)",
        "Eat a Mediterranean diet (fruits, vegetables, olive oil, fish)",
        "Exercise moderately for 150 minutes per week",
        "Maintain a healthy weight and avoid obesity",
        "Limit or avoid alcohol and quit smoking",
        "Get adequate sleep and manage chronic stress",
    ]
    if risk_level == "High":
        return [
            "🚨 Consult a doctor or oncologist immediately",
            "Request a clinical breast examination and imaging (mammogram/ultrasound/MRI)",
            "Discuss BRCA genetic testing with your doctor",
            "Ask about chemoprevention options (tamoxifen, raloxifene) if high-risk",
            "Consider joining a high-risk breast cancer surveillance program",
        ] + base_recs
    elif risk_level == "Medium":
        return [
            "Schedule an appointment with your doctor within 1–2 weeks",
            "Request a mammogram and ultrasound if not done recently",
            "Discuss all symptoms with your doctor honestly",
            "Ask about your personal screening schedule",
        ] + base_recs
    else:
        return [
            "Continue annual routine check-ups",
            "Get a mammogram annually if you are 40 years or older",
        ] + base_recs


# Singleton instances (loaded once at startup)
fna_model = FNAModel()
symptoms_model = SymptomsModel()
