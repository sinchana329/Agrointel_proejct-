from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)
    farm_name: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: str
    full_name: str
    email: EmailStr
    farm_name: Optional[str] = None
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class DiseasePrediction(BaseModel):
    crop: str
    disease: str
    confidence: float
    is_healthy: bool
    all_predictions: List[Dict[str, Any]]
    recommendation: str
    model_loaded: bool
    message: Optional[str] = None


class ScanHistoryItem(BaseModel):
    id: str
    crop: str
    disease: str
    confidence: float
    image_filename: str
    created_at: datetime


class WeatherCurrent(BaseModel):
    city: str
    temperature: float
    feels_like: float
    humidity: int
    pressure: int
    wind_speed: float
    description: str
    icon: str
    sunrise: Optional[int] = None
    sunset: Optional[int] = None


class WeatherForecastDay(BaseModel):
    date: str
    temp_min: float
    temp_max: float
    humidity: int
    description: str
    rain_mm: float
    risk_level: str


class WeatherAnalytics(BaseModel):
    overall_risk: str
    risk_score: float
    factors: List[str]
    crop_advisories: Dict[str, str]


class RecommendationItem(BaseModel):
    category: str
    priority: str
    title: str
    description: str


class AnalyticsSummary(BaseModel):
    total_scans: int
    disease_counts: Dict[str, int]
    crop_counts: Dict[str, int]
    recent_scans: List[ScanHistoryItem]
    weather_risk: Optional[str] = None
