import json
import logging
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import numpy as np

from app.config import get_settings
from app.services.image_service import preprocess_for_model

logger = logging.getLogger(__name__)

# Class labels aligned with ml_training/train_model.py
CLASS_LABELS: List[str] = [
    "Tomato___healthy",
    "Tomato___Early_blight",
    "Tomato___Late_blight",
    "Tomato___Leaf_Mold",
    "Potato___healthy",
    "Potato___Early_blight",
    "Potato___Late_blight",
    "Corn___healthy",
    "Corn___Common_rust",
    "Corn___Northern_Leaf_Blight",
    "Corn___Gray_leaf_spot",
    "Rice___healthy",
    "Rice___Brown_spot",
    "Rice___Leaf_blast",
    "Wheat___healthy",
    "Wheat___Brown_rust",
    "Wheat___Septoria",
]

CROP_DISEASE_TIPS: Dict[str, str] = {
    "healthy": "Crop appears healthy. Continue regular monitoring and balanced fertilization.",
    "Early_blight": "Remove infected leaves. Apply copper-based fungicide. Improve air circulation.",
    "Late_blight": "Urgent: apply fungicide immediately. Destroy severely infected plants to limit spread.",
    "Leaf_Mold": "Reduce humidity in greenhouse. Use chlorothalonil or approved fungicide.",
    "Common_rust": "Plant resistant varieties. Apply fungicide at first sign of rust pustules.",
    "Northern_Leaf_Blight": "Rotate crops. Apply fungicide when lesions appear on lower leaves.",
    "Gray_leaf_spot": "Use tolerant hybrids. Fungicide at VT growth stage if pressure is high.",
    "Brown_spot": "Ensure adequate potassium. Seed treatment and foliar fungicide recommended.",
    "Leaf_blast": "Avoid excessive nitrogen. Use resistant varieties and tricyclazole where approved.",
    "Brown_rust": "Monitor regularly. Apply propiconazole if stripe rust exceeds threshold.",
    "Septoria": "Remove crop residue. Apply fungicide at flag leaf emergence.",
}

_model = None
_model_loaded = False
_model_error: Optional[str] = None


def _resolve_model_path() -> Path:
    settings = get_settings()
    base = Path(__file__).resolve().parent.parent.parent
    return base / settings.model_path


def _load_class_labels() -> List[str]:
    model_path = _resolve_model_path()
    labels_path = model_path.parent / "class_labels.json"
    if labels_path.exists():
        with open(labels_path, "r", encoding="utf-8") as f:
            return json.load(f)
    return CLASS_LABELS


def load_model() -> bool:
    global _model, _model_loaded, _model_error
    if _model_loaded and _model is not None:
        return True
    model_path = _resolve_model_path()
    if not model_path.exists():
        _model_error = (
            f"Model not found at {model_path}. "
            "Run: python ml_training/train_model.py from project root."
        )
        logger.warning(_model_error)
        return False
    try:
        import tensorflow as tf

        _model = tf.keras.models.load_model(str(model_path))
        _model_loaded = True
        _model_error = None
        logger.info("Loaded disease model from %s", model_path)
        return True
    except Exception as exc:
        _model_error = str(exc)
        logger.error("Failed to load model: %s", exc)
        return False


def parse_label(label: str) -> Tuple[str, str, bool]:
    parts = label.split("___")
    crop = parts[0] if parts else "Unknown"
    disease = parts[1] if len(parts) > 1 else label
    is_healthy = "healthy" in disease.lower()
    return crop, disease, is_healthy


def get_recommendation(disease: str) -> str:
    for key, tip in CROP_DISEASE_TIPS.items():
        if key.lower() in disease.lower():
            return tip
    return "Consult local agricultural extension officer for treatment plan."


def predict_disease(image_path: Path) -> Dict[str, Any]:
    labels = _load_class_labels()
    if not load_model():
        return {
            "model_loaded": False,
            "message": _model_error
            or "Model not trained. See README for training instructions.",
            "crop": "N/A",
            "disease": "Model unavailable",
            "confidence": 0.0,
            "is_healthy": False,
            "all_predictions": [],
            "recommendation": "Train the model first using ml_training/train_model.py",
        }

    batch = preprocess_for_model(image_path)
    preds = _model.predict(batch, verbose=0)[0]
    top_indices = np.argsort(preds)[::-1][:5]
    all_predictions = [
        {
            "label": labels[i] if i < len(labels) else f"class_{i}",
            "confidence": round(float(preds[i]) * 100, 2),
        }
        for i in top_indices
    ]
    best_idx = int(top_indices[0])
    best_label = labels[best_idx] if best_idx < len(labels) else f"class_{best_idx}"
    crop, disease, is_healthy = parse_label(best_label)
    confidence = round(float(preds[best_idx]) * 100, 2)

    return {
        "model_loaded": True,
        "message": None,
        "crop": crop,
        "disease": disease,
        "confidence": confidence,
        "is_healthy": is_healthy,
        "all_predictions": all_predictions,
        "recommendation": get_recommendation(disease),
    }
