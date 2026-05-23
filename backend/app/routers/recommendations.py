from fastapi import APIRouter, Depends

from app.deps import get_current_user_id
from app.database import get_db
from app.services.recommendation_service import build_recommendations
from app.services.weather_service import (
    compute_weather_analytics,
    get_current_weather,
    get_forecast,
)

router = APIRouter(prefix="/api/recommendations", tags=["recommendations"])


@router.get("/")
async def get_recommendations(user_id: str = Depends(get_current_user_id)):
    db = get_db()
    weather_analytics = None
    try:
        current = await get_current_weather()
        forecast = await get_forecast()
        weather_analytics = compute_weather_analytics(current, forecast)
    except Exception:
        pass

    cursor = db.scans.find({"user_id": user_id}).sort("created_at", -1).limit(5)
    scans = await cursor.to_list(5)
    recent = [
        {
            "crop": s.get("crop"),
            "disease": s.get("disease"),
            "is_healthy": s.get("healthy", False),
        }
        for s in scans
    ]

    latest_disease = None
    if scans:
        s = scans[0]
        conf = s.get("confidence", 0)
        if isinstance(conf, float) and conf <= 1:
            conf = round(conf * 100, 2)
        latest_disease = {
            "model_loaded": True,
            "crop": s.get("crop"),
            "disease": s.get("disease"),
            "confidence": conf,
            "is_healthy": s.get("healthy", False),
            "recommendation": "",
        }

    return build_recommendations(
        disease_result=latest_disease,
        weather_analytics=weather_analytics,
        recent_scans=recent,
    )
