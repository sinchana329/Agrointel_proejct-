import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { dashboardApi, healthApi } from "../api/client";

export default function Home() {
  const { user } = useAuth();
  const { t, lang } = useLanguage();
  const [dash, setDash] = useState(null);
  const [health, setHealth] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      dashboardApi.stats().catch((e) => ({ error: e })),
      healthApi.check().catch(() => null),
    ]).then(([d, h]) => {
      if (d?.error) setError(d.error.response?.data?.detail || "Dashboard unavailable");
      else setDash(d?.data);
      setHealth(h?.data);
    });
  }, []);

  const weather = dash?.weather;

  return (
    <div>
      <h1 className="page-title">
        {lang === "kn" ? `ಸ್ವಾಗತ, ${user?.full_name}` : `Welcome, ${user?.full_name}`}
      </h1>
      <p className="page-sub">
        {lang === "kn"
          ? "ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ ಬೆಳೆ ರೋಗ ಪತ್ತೆಹಚ್ಚುವಿಕೆ ಮತ್ತು ಹವಾಮಾನ ವಿಶ್ಲೇಷಣೆ — ಬೆಂಗಳೂರು, ಭಾರತ"
          : "AI crop disease detection & weather analytics — Bangalore, India"}
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      {health?.missing_env?.length > 0 && (
        <div className="alert alert-info">
          Configure in backend/.env: {health.missing_env.join(", ")}
        </div>
      )}

      <div className="grid-3">
        <div className="card stat-box">
          <div className="value">{weather ? `${Math.round(weather.temp_c)}°C` : "—"}</div>
          <div className="label">{lang === "kn" ? "ಪ್ರಸ್ತುತ ತಾಪಮಾನ" : "Current Temp"}</div>
        </div>
        <div className="card stat-box">
          <div className="value">{weather?.humidity ?? "—"}%</div>
          <div className="label">{lang === "kn" ? "ಆರ್ದ್ರತೆ" : "Humidity"}</div>
        </div>
        <div className="card stat-box">
          <div className="value">{dash?.total_scans ?? 0}</div>
          <div className="label">{lang === "kn" ? "ಒಟ್ಟು ಸ್ಕ್ಯಾನ್‌ಗಳು" : "Total Scans"}</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>{lang === "kn" ? "ತ್ವರಿತ ಕ್ರಿಯೆಗಳು" : "Quick Actions"}</h3>
          <Link to="/disease" className="btn btn-primary" style={{ marginRight: "0.5rem" }}>
            {lang === "kn" ? "ರೋಗ ಪತ್ತೆಹಚ್ಚಿ" : "Detect Disease"}
          </Link>
          <Link to="/weather" className="btn btn-outline">
            {lang === "kn" ? "ಹವಾಮಾನ ವೀಕ್ಷಿಸಿ" : "View Weather"}
          </Link>
        </div>
        <div className="card">
          <h3>{lang === "kn" ? "ಸಿಸ್ಟಮ್ ಸ್ಥಿತಿ" : "System Status"}</h3>
          <p>MongoDB: <strong>{health?.mongodb === "connected" ? (lang === "kn" ? "ಸಂಪರ್ಕಗೊಂಡಿದೆ" : "connected") : (lang === "kn" ? "ಸಂಪರ್ಕ ಕಡಿತಗೊಂಡಿದೆ" : "disconnected")}</strong></p>
          <p>ML Model: <strong>{health?.model === "loaded" ? (lang === "kn" ? "ಲೋಡ್ ಆಗಿದೆ" : "loaded") : (lang === "kn" ? "ಲೋಡ್ ಆಗಿಲ್ಲ" : "not loaded")}</strong></p>
          <p>{lang === "kn" ? "ಹವಾಮಾನ:" : "Weather:"} <strong>{weather?.description ?? "—"}</strong></p>
        </div>
      </div>

      <div className="card">
        <h3>{lang === "kn" ? "ಬೆಂಬಲಿತ ಬೆಳೆಗಳು" : "Supported Crops"}</h3>
        <p>
          {lang === "kn"
            ? "ಟೊಮೆಟೊ, ಆಲೂಗಡ್ಡೆ, ಮೆಕ್ಕೆಜೋಳ, ಭತ್ತ (ಅಕ್ಕಿ), ಗೋಧಿ"
            : (dash?.crops_supported?.join(", ") || "Tomato, Potato, Corn, Rice, Wheat")}
        </p>
      </div>
    </div>
  );
}
