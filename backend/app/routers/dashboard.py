from fastapi import APIRouter, Depends

from app.data.crops import CROPS
from app.database import get_db
from app.deps import get_current_user_id
from app.schemas import DashboardStats, ScanHistoryItem
from app.services.weather import fetch_farm_weather

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("", response_model=DashboardStats)
async def dashboard(user_id: str = Depends(get_current_user_id)):
    db = get_db()
    total = await db.scans.count_documents({"user_id": user_id})
    cursor = db.scans.find({"user_id": user_id}).sort("created_at", -1).limit(5)
    recent = []
    async for doc in cursor:
        recent.append(
            ScanHistoryItem(
                id=doc["_id"],
                crop=doc.get("crop", "Unknown"),
                crop_kn=doc.get("crop_kn", doc.get("crop", "ಅಜ್ಞಾತ")),
                disease=doc.get("disease", "Unknown"),
                disease_kn=doc.get("disease_kn", doc.get("disease", "ಅಜ್ಞಾತ")),
                confidence=doc.get("confidence", 0.0),
                healthy=doc.get("healthy", False),
                image_url=f"/uploads/{doc.get('image_path', '')}",
                created_at=doc["created_at"],
            )
        )

    weather = await fetch_farm_weather()
    return DashboardStats(
        total_scans=total,
        recent_scans=recent,
        weather=weather,
        crops_supported=[c["name"] for c in CROPS],
    )
