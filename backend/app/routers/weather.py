from fastapi import APIRouter, HTTPException

from app.config import get_settings
from app.models.schemas import WeatherAnalytics, WeatherCurrent, WeatherForecastDay
from app.services.weather_service import (
    compute_weather_analytics,
    get_current_weather,
    get_forecast,
)

router = APIRouter(prefix="/api/weather", tags=["Weather"])


@router.get("/location")
async def farm_location():
    s = get_settings()
    return {
        "city": s.farm_city,
        "state": s.farm_state,
        "country": s.farm_country,
        "lat": s.farm_lat,
        "lon": s.farm_lon,
    }


@router.get("/current", response_model=WeatherCurrent)
async def current_weather():
    try:
        data = await get_current_weather()
        return WeatherCurrent(**data)
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))


@router.get("/forecast", response_model=list[WeatherForecastDay])
async def forecast():
    try:
        data = await get_forecast()
        return [WeatherForecastDay(**d) for d in data]
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))


@router.get("/analytics", response_model=WeatherAnalytics)
async def weather_analytics():
    try:
        current = await get_current_weather()
        forecast = await get_forecast()
        analytics = compute_weather_analytics(current, forecast)
        return WeatherAnalytics(**analytics)
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))
