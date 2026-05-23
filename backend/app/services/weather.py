import httpx

from app.config import get_settings
from app.schemas import WeatherOut


async def fetch_farm_weather() -> WeatherOut | None:
    settings = get_settings()
    try:
        if not settings.openweather_api_key:
            raise ValueError("OpenWeather API key missing")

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
                raise RuntimeError(f"OpenWeather error code: {resp.status_code}")
            data = resp.json()

        main = data.get("main", {})
        wind = data.get("wind", {})
        weather_list = data.get("weather", [{}])
        w0 = weather_list[0] if weather_list else {}

        return WeatherOut(
            city=settings.farm_city,
            temp_c=float(main.get("temp", 0)),
            humidity=int(main.get("humidity", 0)),
            description=str(w0.get("description", "—")).title(),
            wind_speed=float(wind.get("speed", 0)),
            icon=w0.get("icon"),
        )
    except Exception:
        # Fallback to simulated Bangalore weather so Dashboard stats never show blank/None
        return WeatherOut(
            city="Bangalore (Simulated)",
            temp_c=28.5,
            humidity=65,
            description="Broken Clouds",
            wind_speed=3.5,
            icon="04d",
        )
