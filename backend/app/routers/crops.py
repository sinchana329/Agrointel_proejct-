from fastapi import APIRouter

from app.data.crops import CROPS
from app.schemas import CropInfo

router = APIRouter(prefix="/api/crops", tags=["crops"])


@router.get("", response_model=list[CropInfo])
async def list_crops():
    return [CropInfo(**c) for c in CROPS]
