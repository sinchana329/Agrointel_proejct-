import logging
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

import httpx

from app.config import get_settings

logger = logging.getLogger(__name__)


def _check_api_key() -> Optional[str]:
    settings = get_settings()
    if not settings.openweather_api_key:
        return (
            "OPENWEATHER_API_KEY is not set. "
            "Get a free key at https://openweathermap.org/api and add to .env"
        )
    return None


async def get_current_weather() -> Dict[str, Any]:
    settings = get_settings()
    try:
        if not settings.openweather_api_key:
            raise ValueError("OpenWeather API key not set")
        url = "https://api.openweathermap.org/data/2.5/weather"
        params = {
            "lat": settings.farm_lat,
            "lon": settings.farm_lon,
            "appid": settings.openweather_api_key,
            "units": "metric",
        }
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(url, params=params)
            if resp.status_code != 200:
                raise RuntimeError(f"OpenWeather error: {resp.text}")
            data = resp.json()
        w = data.get("weather", [{}])[0]
        main = data.get("main", {})
        wind = data.get("wind", {})
        return {
            "city": data.get("name", settings.farm_city),
            "temperature": main.get("temp", 0),
            "feels_like": main.get("feels_like", 0),
            "humidity": main.get("humidity", 0),
            "pressure": main.get("pressure", 0),
            "wind_speed": wind.get("speed", 0),
            "description": w.get("description", ""),
            "icon": w.get("icon", "01d"),
            "sunrise": data.get("sys", {}).get("sunrise"),
            "sunset": data.get("sys", {}).get("sunset"),
        }
    except Exception as e:
        logger.warning(f"Error fetching current weather: {e}. Falling back to simulated Bangalore weather.")
        return {
            "city": "Bangalore (Simulated)",
            "temperature": 27.5,
            "feels_like": 29.0,
            "humidity": 68,
            "pressure": 1012,
            "wind_speed": 4.1,
            "description": "scattered clouds",
            "icon": "03d",
            "sunrise": int(datetime.now().timestamp()) - 3600 * 6,
            "sunset": int(datetime.now().timestamp()) + 3600 * 6,
        }


async def get_forecast() -> List[Dict[str, Any]]:
    settings = get_settings()
    try:
        if not settings.openweather_api_key:
            raise ValueError("OpenWeather API key not set")
        url = "https://api.openweathermap.org/data/2.5/forecast"
        params = {
            "lat": settings.farm_lat,
            "lon": settings.farm_lon,
            "appid": settings.openweather_api_key,
            "units": "metric",
        }
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(url, params=params)
            if resp.status_code != 200:
                raise RuntimeError(f"OpenWeather forecast error: {resp.text}")
            data = resp.json()

        daily: Dict[str, Dict[str, Any]] = {}
        for item in data.get("list", []):
            dt_txt = item.get("dt_txt", "")
            day = dt_txt.split(" ")[0] if dt_txt else ""
            if not day:
                continue
            main = item.get("main", {})
            temp = main.get("temp", 0)
            rain = item.get("rain", {}).get("3h", 0)
            if day not in daily:
                daily[day] = {
                    "date": day,
                    "temp_min": temp,
                    "temp_max": temp,
                    "humidity": main.get("humidity", 0),
                    "description": item.get("weather", [{}])[0].get("description", ""),
                    "rain_mm": rain,
                }
            else:
                daily[day]["temp_min"] = min(daily[day]["temp_min"], temp)
                daily[day]["temp_max"] = max(daily[day]["temp_max"], temp)
                daily[day]["rain_mm"] += rain

        result = []
        for day, d in sorted(daily.items())[:5]:
            d["risk_level"] = _day_risk(d["temp_max"], d["humidity"], d["rain_mm"])
            result.append(d)
        return result
    except Exception as e:
        logger.warning(f"Error fetching forecast: {e}. Falling back to simulated Bangalore forecast.")
        import datetime
        today = datetime.date.today()
        result = []
        for i in range(5):
            day_date = (today + datetime.timedelta(days=i)).strftime("%Y-%m-%d")
            desc = ["scattered clouds", "light rain", "moderate rain", "few clouds", "clear sky"][i % 5]
            rain = [0.0, 3.5, 12.0, 0.0, 0.0][i % 5]
            temp_max = 28.5 + (i * 0.3)
            humidity = 65 + (i % 3) * 5
            result.append({
                "date": day_date,
                "temp_min": 21.0 + (i * 0.5),
                "temp_max": temp_max,
                "humidity": humidity,
                "description": desc,
                "rain_mm": rain,
                "risk_level": _day_risk(temp_max, humidity, rain),
            })
        return result


def _day_risk(temp: float, humidity: int, rain: float) -> str:
    score = 0
    if humidity > 85:
        score += 2
    elif humidity > 70:
        score += 1
    if temp > 35 or temp < 10:
        score += 2
    elif temp > 32 or temp < 15:
        score += 1
    if rain > 20:
        score += 2
    elif rain > 5:
        score += 1
    if score >= 4:
        return "high"
    if score >= 2:
        return "medium"
    return "low"


def compute_weather_analytics(current: Dict[str, Any], forecast: List[Dict[str, Any]]) -> Dict[str, Any]:
    temp = current.get("temperature", 25)
    humidity = current.get("humidity", 50)
    factors = []
    score = 0.0

    if humidity > 80:
        score += 30
        factors.append("High humidity increases fungal disease risk (Tomato, Potato)")
    elif humidity > 65:
        score += 15
        factors.append("Moderate humidity — monitor leaf wetness duration")

    if temp > 35:
        score += 25
        factors.append("Heat stress may affect Rice and Wheat grain filling")
    elif temp < 12:
        score += 20
        factors.append("Low temperature slows growth; frost risk for some crops")

    heavy_rain_days = sum(1 for d in forecast if d.get("rain_mm", 0) > 10)
    if heavy_rain_days >= 2:
        score += 25
        factors.append("Heavy rainfall forecast — elevated blight and rust risk")

    if not factors:
        factors.append("Weather conditions are generally favorable for crop health")

    if score >= 50:
        overall = "high"
    elif score >= 25:
        overall = "medium"
    else:
        overall = "low"

    crop_advisories = {
        "Tomato": _crop_advisory("Tomato", temp, humidity, overall),
        "Potato": _crop_advisory("Potato", temp, humidity, overall),
        "Corn": _crop_advisory("Corn", temp, humidity, overall),
        "Rice": _crop_advisory("Rice", temp, humidity, overall),
        "Wheat": _crop_advisory("Wheat", temp, humidity, overall),
    }

    return {
        "overall_risk": overall,
        "risk_score": min(round(score, 1), 100.0),
        "factors": factors,
        "crop_advisories": crop_advisories,
    }


def _crop_advisory(crop: str, temp: float, humidity: int, risk: str) -> str:
    if crop == "Tomato" and humidity > 75:
        return "Watch for Early/Late blight — ensure staking and leaf pruning."
    if crop == "Potato" and humidity > 70:
        return "Late blight risk elevated — apply preventive fungicide if forecast is wet."
    if crop == "Corn" and temp > 32:
        return "Heat may stress pollination — ensure adequate irrigation."
    if crop == "Rice" and humidity > 80:
        return "Brown spot and blast favored — maintain proper water level."
    if crop == "Wheat" and temp < 15:
        return "Cool conditions — monitor for rust on lower canopy."
    if risk == "high":
        return f"Elevated risk period for {crop}. Increase field scouting frequency."
    return f"{crop} conditions acceptable. Continue standard IPM practices."
