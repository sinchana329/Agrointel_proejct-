from datetime import datetime
from typing import Any

from pydantic import BaseModel, EmailStr, Field


class UserRegister(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: str
    name: str
    email: EmailStr
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class CropInfo(BaseModel):
    id: str
    name: str
    season: str
    water_need: str
    soil: str
    diseases: list[str]


class WeatherOut(BaseModel):
    city: str
    temp_c: float
    humidity: int
    description: str
    wind_speed: float
    icon: str | None = None


class DiseasePrediction(BaseModel):
    crop: str
    crop_kn: str
    disease: str
    disease_kn: str
    confidence: float
    healthy: bool
    recommendation: str
    recommendation_kn: str
    formatted_result: str
    formatted_result_kn: str


class ScanHistoryItem(BaseModel):
    id: str
    crop: str
    crop_kn: str
    disease: str
    disease_kn: str
    confidence: float
    healthy: bool
    image_url: str | None
    created_at: datetime


class DashboardStats(BaseModel):
    total_scans: int
    recent_scans: list[ScanHistoryItem]
    weather: WeatherOut | None
    crops_supported: list[str]


class MessageResponse(BaseModel):
    message: str
    detail: Any | None = None
