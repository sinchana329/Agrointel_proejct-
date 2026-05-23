from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from bson import ObjectId

from app.database import get_database


async def save_scan(
    user_id: str,
    crop: str,
    disease: str,
    confidence: float,
    image_filename: str,
    is_healthy: bool,
    all_predictions: List[Dict[str, Any]],
) -> Dict[str, Any]:
    db = get_database()
    if db is None:
        raise RuntimeError("Database not connected")
    doc = {
        "user_id": user_id,
        "crop": crop,
        "disease": disease,
        "confidence": confidence,
        "image_filename": image_filename,
        "is_healthy": is_healthy,
        "all_predictions": all_predictions,
        "created_at": datetime.now(timezone.utc),
    }
    result = await db.scans.insert_one(doc)
    doc["_id"] = result.inserted_id
    return doc


async def get_user_scans(user_id: str, limit: int = 50) -> List[Dict[str, Any]]:
    db = get_database()
    if db is None:
        return []
    cursor = db.scans.find({"user_id": user_id}).sort("created_at", -1).limit(limit)
    return await cursor.to_list(length=limit)


async def get_analytics_summary(user_id: str) -> Dict[str, Any]:
    scans = await get_user_scans(user_id, limit=100)
    disease_counts: Dict[str, int] = {}
    crop_counts: Dict[str, int] = {}
    for s in scans:
        d = s.get("disease", "unknown")
        c = s.get("crop", "unknown")
        disease_counts[d] = disease_counts.get(d, 0) + 1
        crop_counts[c] = crop_counts.get(c, 0) + 1

    recent = [
        {
            "id": str(s["_id"]),
            "crop": s.get("crop", ""),
            "disease": s.get("disease", ""),
            "confidence": s.get("confidence", 0),
            "image_filename": s.get("image_filename", ""),
            "created_at": s.get("created_at"),
        }
        for s in scans[:10]
    ]

    return {
        "total_scans": len(scans),
        "disease_counts": disease_counts,
        "crop_counts": crop_counts,
        "recent_scans": recent,
    }


def scan_to_history_item(scan: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "id": str(scan["_id"]),
        "crop": scan.get("crop", ""),
        "disease": scan.get("disease", ""),
        "confidence": scan.get("confidence", 0),
        "image_filename": scan.get("image_filename", ""),
        "created_at": scan.get("created_at"),
    }
