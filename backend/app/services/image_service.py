import uuid
from pathlib import Path
from typing import Tuple

import cv2
import numpy as np
from fastapi import UploadFile

from app.config import get_settings


def ensure_upload_dir() -> Path:
    settings = get_settings()
    path = Path(settings.upload_dir)
    path.mkdir(parents=True, exist_ok=True)
    return path


async def save_upload(file: UploadFile) -> Tuple[str, Path]:
    settings = get_settings()
    upload_dir = ensure_upload_dir()
    ext = Path(file.filename or "image.jpg").suffix or ".jpg"
    if ext.lower() not in {".jpg", ".jpeg", ".png", ".webp", ".bmp"}:
        ext = ".jpg"
    filename = f"{uuid.uuid4().hex}{ext}"
    filepath = upload_dir / filename
    content = await file.read()
    max_bytes = settings.max_upload_mb * 1024 * 1024
    if len(content) > max_bytes:
        raise ValueError(f"File exceeds {settings.max_upload_mb}MB limit")
    with open(filepath, "wb") as f:
        f.write(content)
    return filename, filepath


def preprocess_for_model(image_path: Path, target_size: Tuple[int, int] = (224, 224)) -> np.ndarray:
    """OpenCV preprocessing: resize, denoise, normalize for CNN input."""
    img = cv2.imread(str(image_path))
    if img is None:
        raise ValueError("Could not read image file")
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    img = cv2.resize(img, target_size, interpolation=cv2.INTER_AREA)
    img = cv2.fastNlMeansDenoisingColored(img, None, 6, 6, 7, 21)
    img = img.astype(np.float32) / 255.0
    return np.expand_dims(img, axis=0)


def preprocess_preview(image_path: Path) -> dict:
    """Return metadata about preprocessing steps for API response."""
    img = cv2.imread(str(image_path))
    if img is None:
        raise ValueError("Could not read image")
    h, w = img.shape[:2]
    resized = cv2.resize(img, (224, 224))
    gray = cv2.cvtColor(resized, cv2.COLOR_BGR2GRAY)
    edges = cv2.Canny(gray, 50, 150)
    edge_density = float(np.count_nonzero(edges)) / edges.size
    return {
        "original_size": {"width": w, "height": h},
        "resized_to": [224, 224],
        "denoising": "fastNlMeansDenoisingColored",
        "edge_density": round(edge_density, 4),
        "channels": 3,
    }
