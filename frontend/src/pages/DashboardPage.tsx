import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Dashboard, api } from "../api/client";
import { useLanguage } from "../context/LanguageContext";

export default function DashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState("");
  const { t, lang } = useLanguage();

  useEffect(() => {
    api.dashboard().then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p className="muted">Loading dashboard…</p>;

  const w = data.weather;

  return (
    <div>
      <h1>{t('dash.welcome')}</h1>
      <p className="muted">Bangalore region · 5 supported crops</p>

      <div className="grid-2" style={{ marginTop: "1.5rem" }}>
        <div className="card">
          <h3>Weather</h3>
          {w ? (
            <>
              <p style={{ fontSize: "2rem", margin: "0.5rem 0" }}>{w.temp_c.toFixed(1)}°C</p>
              <p>{w.description} · Humidity {w.humidity}% · Wind {w.wind_speed} m/s</p>
            </>
          ) : (
            <p className="muted">Weather unavailable</p>
          )}
          <Link to="/weather">Full forecast →</Link>
        </div>
        <div className="card">
          <h3>Scans</h3>
          <p style={{ fontSize: "2rem", margin: "0.5rem 0" }}>{data.total_scans}</p>
          <p className="muted">Total disease detections</p>
          <Link to="/scan">New scan →</Link>
        </div>
      </div>

      <div className="card" style={{ marginTop: "1rem" }}>
        <h3>Supported crops</h3>
        <p>{data.crops_supported.join(" · ")}</p>
      </div>

      {data.recent_scans.length > 0 && (
        <div className="card" style={{ marginTop: "1rem" }}>
          <h3>{t('history.title')}</h3>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {data.recent_scans.map((s) => (
              <li key={s.id} style={{ padding: "0.8rem 0", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                <strong>{lang === 'kn' ? s.crop_kn : s.crop}</strong> — {lang === 'kn' ? s.disease_kn : s.disease}{" "}
                <span className={s.healthy ? "badge badge-healthy" : "badge badge-alert"}>
                  {(s.confidence * 100).toFixed(0)}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
