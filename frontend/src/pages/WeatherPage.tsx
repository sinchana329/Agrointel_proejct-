import { useEffect, useState } from "react";
import { Weather, api } from "../api/client";

export default function WeatherPage() {
  const [weather, setWeather] = useState<Weather | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.weather().then(setWeather).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!weather) return <p className="muted">Loading weather…</p>;

  const iconUrl = weather.icon
    ? `https://openweathermap.org/img/wn/${weather.icon}@2x.png`
    : null;

  return (
    <div>
      <h1>Farm weather</h1>
      <p className="muted">Live OpenWeather data for your Bangalore farm coordinates</p>
      <div className="card" style={{ marginTop: "1rem", maxWidth: 420 }}>
        <h2>{weather.city}</h2>
        {iconUrl && <img src={iconUrl} alt="" width={80} height={80} />}
        <p style={{ fontSize: "3rem", margin: "0.25rem 0" }}>{weather.temp_c.toFixed(1)}°C</p>
        <p style={{ fontSize: "1.2rem" }}>{weather.description}</p>
        <p>Humidity: {weather.humidity}%</p>
        <p>Wind: {weather.wind_speed} m/s</p>
      </div>
    </div>
  );
}
