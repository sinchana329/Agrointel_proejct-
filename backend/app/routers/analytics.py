from fastapi import APIRouter, Depends

from app.deps import get_current_user_id
from app.database import get_db
from app.schemas import ScanHistoryItem
from app.services.weather_service import (
    compute_weather_analytics,
    get_current_weather,
    get_forecast,
)

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/summary")
async def summary(user_id: str = Depends(get_current_user_id)):
    db = get_db()
    scans = await db.scans.find({"user_id": user_id}).sort("created_at", -1).to_list(100)
    disease_counts = {}
    crop_counts = {}
    for s in scans:
        disease_counts[s.get("disease", "unknown")] = disease_counts.get(s.get("disease", "unknown"), 0) + 1
        crop_counts[s.get("crop", "unknown")] = crop_counts.get(s.get("crop", "unknown"), 0) + 1

    recent = [
        {
            "id": s["_id"],
            "crop": s.get("crop", ""),
            "disease": s.get("disease", ""),
            "confidence": round(float(s.get("confidence", 0)) * 100, 2)
            if float(s.get("confidence", 0)) <= 1
            else s.get("confidence", 0),
            "image_filename": s.get("image_path", ""),
            "created_at": s.get("created_at"),
        }
        for s in scans[:10]
    ]

    weather_risk = None
    try:
        current = await get_current_weather()
        forecast = await get_forecast()
        wa = compute_weather_analytics(current, forecast)
        weather_risk = wa.get("overall_risk")
    except Exception:
        pass

    return {
        "total_scans": len(scans),
        "disease_counts": disease_counts,
        "crop_counts": crop_counts,
        "recent_scans": recent,
        "weather_risk": weather_risk,
    }


@router.get("/history", response_model=list[ScanHistoryItem])
async def history(user_id: str = Depends(get_current_user_id), limit: int = 50):
    db = get_db()
    cursor = db.scans.find({"user_id": user_id}).sort("created_at", -1).limit(min(limit, 50))
    items = []
    async for doc in cursor:
        conf = doc.get("confidence", 0)
        if isinstance(conf, float) and conf <= 1:
            conf = round(conf * 100, 2)
        items.append(
            ScanHistoryItem(
                id=doc["_id"],
                crop=doc["crop"],
                disease=doc["disease"],
                confidence=conf,
                healthy=doc.get("healthy", False),
                image_url=f"/uploads/{doc.get('image_path', '')}",
                created_at=doc["created_at"],
            )
        )
    return items
