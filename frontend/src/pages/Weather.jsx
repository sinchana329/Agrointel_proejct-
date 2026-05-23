import { useEffect, useState } from "react";
import { weatherApi } from "../api/client";
import { useLanguage } from "../context/LanguageContext";

const TRANSLATION_MAP = {
  // Factors
  "High humidity increases fungal disease risk (Tomato, Potato)": 
    "ಹೆಚ್ಚಿನ ಆರ್ದ್ರತೆಯು ಶಿಲೀಂಧ್ರ ರೋಗದ ಅಪಾಯವನ್ನು ಹೆಚ್ಚಿಸುತ್ತದೆ (ಟೊಮೆಟೊ, ಆಲೂಗಡ್ಡೆ)",
  "Moderate humidity — monitor leaf wetness duration": 
    "ಮಧ್ಯಮ ಆರ್ದ್ರತೆ — ಎಲೆಗಳ ತೇವಾಂಶದ ಅವಧಿಯನ್ನು ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡಿ",
  "Heat stress may affect Rice and Wheat grain filling": 
    "ಶಾಖದ ಒತ್ತಡವು ಭತ್ತ ಮತ್ತು ಗೋಧಿಯ ಧಾನ್ಯ ತುಂಬುವಿಕೆಯ ಮೇಲೆ ಪರಿಣಾಮ ಬೀರಬಹುದು",
  "Low temperature slows growth; frost risk for some crops": 
    "ಕಡಿಮೆ ತಾಪಮಾನವು ಬೆಳವಣಿಗೆಯನ್ನು ನಿಧಾನಗೊಳಿಸುತ್ತದೆ; ಕೆಲವು ಬೆಳೆಗಳಿಗೆ ಹಿಮದ ಅಪಾಯವಿದೆ",
  "Heavy rainfall forecast — elevated blight and rust risk": 
    "ಭಾರೀ ಮಳೆಯ ಮುನ್ಸೂಚನೆ — ಬ್ಲೈಟ್ ಮತ್ತು ರಸ್ಟ್ ರೋಗಗಳ ಅಪಾಯ ಹೆಚ್ಚಾಗಿದೆ",
  "Weather conditions are generally favorable for crop health": 
    "ಹವಾಮಾನ ಪರಿಸ್ಥಿತಿಗಳು ಸಾಮಾನ್ಯವಾಗಿ ಬೆಳೆಗಳ ಆರೋಗ್ಯಕ್ಕೆ ಅನುಕೂಲಕರವಾಗಿವೆ",

  // Crop names
  "Tomato": "ಟೊಮೆಟೊ",
  "Potato": "ಆಲೂಗಡ್ಡೆ",
  "Corn": "ಮೆಕ್ಕೆಜೋಳ",
  "Rice": "ಭತ್ತ (ಅಕ್ಕಿ)",
  "Wheat": "ಗೋಧಿ",

  // Advisories
  "Watch for Early/Late blight — ensure staking and leaf pruning.": 
    "ಅರ್ಲಿ/ಲೇಟ್ ಬ್ಲೈಟ್ ರೋಗದ ಬಗ್ಗೆ ಜಾಗರೂಕರಾಗಿರಿ — ಸ್ಟೇಕಿಂಗ್ ಮತ್ತು ಎಲೆ ಕತ್ತರಿಸುವುದನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",
  "Late blight risk elevated — apply preventive fungicide if forecast is wet.": 
    "ಲೇಟ್ ಬ್ಲೈಟ್ ಅಪಾಯ ಹೆಚ್ಚಾಗಿದೆ — ಮಳೆಯ ಮುನ್ಸೂಚನೆ ಇದ್ದರೆ ಮುನ್ನೆಚ್ಚರಿಕೆ ಶಿಲೀಂಧ್ರನಾಶಕವನ್ನು ಸಿಂಪಡಿಸಿ.",
  "Heat may stress pollination — ensure adequate irrigation.": 
    "ಶಾಖವು ಪರಾಗಸ್ಪರ್ಶಕ್ಕೆ ಒತ್ತಡ ಉಂಟುಮಾಡಬಹುದು — ಸಾಕಷ್ಟು ನೀರಾವರಿಯನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",
  "Brown spot and blast favored — maintain proper water level.": 
    "ಕಂದು ಚುಕ್ಕೆ ಮತ್ತು ಬ್ಲಾಸ್ಟ್ ರೋಗಕ್ಕೆ ಅನುಕೂಲಕರವಾಗಿದೆ — ಸರಿಯಾದ ನೀರಿನ ಮಟ್ಟವನ್ನು ಕಾಯ್ದುಕೊಳ್ಳಿ.",
  "Cool conditions — monitor for rust on lower canopy.": 
    "ತಂಪಾದ ವಾತಾವರಣ — ಕೆಳಗಿನ ಎಲೆಗಳಲ್ಲಿ ರಸ್ಟ್ ರೋಗಕ್ಕಾಗಿ ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡಿ.",
  "Elevated risk period for Tomato. Increase field scouting frequency.": 
    "ಟೊಮೆಟೊಗೆ ಹೆಚ್ಚಿನ ಅಪಾಯದ ಅವಧಿ. ಕ್ಷೇತ್ರ ಪರಿಶೀಲನೆಯ ಆವರ್ತನವನ್ನು ಹೆಚ್ಚಿಸಿ.",
  "Elevated risk period for Potato. Increase field scouting frequency.": 
    "ಆಲೂಗಡ್ಡೆಗೆ ಹೆಚ್ಚಿನ ಅಪಾಯದ ಅವಧಿ. ಕ್ಷೇತ್ರ ಪರಿಶೀಲನೆಯ ಆವರ್ತನವನ್ನು ಹೆಚ್ಚಿಸಿ.",
  "Elevated risk period for Corn. Increase field scouting frequency.": 
    "ಮೆಕ್ಕೆಜೋಳಕ್ಕೆ ಹೆಚ್ಚಿನ ಅಪಾಯದ ಅವಧಿ. ಕ್ಷೇತ್ರ ಪರಿಶೀಲನೆಯ ಆವರ್ತನವನ್ನು ಹೆಚ್ಚಿಸಿ.",
  "Elevated risk period for Rice. Increase field scouting frequency.": 
    "ಭತ್ತಕ್ಕೆ ಹೆಚ್ಚಿನ ಅಪಾಯದ ಅವಧಿ. ಕ್ಷೇತ್ರ ಪರಿಶೀಲನೆಯ ಆವರ್ತನವನ್ನು ಹೆಚ್ಚಿಸಿ.",
  "Elevated risk period for Wheat. Increase field scouting frequency.": 
    "ಗೋಧಿಗೆ ಹೆಚ್ಚಿನ ಅಪಾಯದ ಅವಧಿ. ಕ್ಷೇತ್ರ ಪರಿಶೀಲನೆಯ ಆವರ್ತನವನ್ನು ಹೆಚ್ಚಿಸಿ.",
  "Tomato conditions acceptable. Continue standard IPM practices.": 
    "ಟೊಮೆಟೊ ಪರಿಸ್ಥಿತಿಗಳು ಸ್ವೀಕಾರಾರ್ಹವಾಗಿವೆ. ಪ್ರಮಾಣಿತ ಐಪಿಎಂ ವಿಧಾನಗಳನ್ನು ಮುಂದುವರಿಸಿ.",
  "Potato conditions acceptable. Continue standard IPM practices.": 
    "ಆಲೂಗಡ್ಡೆ ಪರಿಸ್ಥಿತಿಗಳು ಸ್ವೀಕಾರಾರ್ಹವಾಗಿವೆ. ಪ್ರಮಾಣಿತ ಐಪಿಎಂ ವಿಧಾನಗಳನ್ನು ಮುಂದುವರಿಸಿ.",
  "Corn conditions acceptable. Continue standard IPM practices.": 
    "ಮೆಕ್ಕೆಜೋಳ ಪರಿಸ್ಥಿತಿಗಳು ಸ್ವೀಕಾರಾರ್ಹವಾಗಿವೆ. ಪ್ರಮಾಣಿತ ಐಪಿಎಂ ವಿಧಾನಗಳನ್ನು ಮುಂದುವರಿಸಿ.",
  "Rice conditions acceptable. Continue standard IPM practices.": 
    "ಭತ್ತದ ಪರಿಸ್ಥಿತಿಗಳು ಸ್ವೀಕಾರಾರ್ಹವಾಗಿವೆ. ಪ್ರಮಾಣಿತ ಐಪಿಎಂ ವಿಧಾನಗಳನ್ನು ಮುಂದುವರಿಸಿ.",
  "Wheat conditions acceptable. Continue standard IPM practices.": 
    "ಗೋಧಿ ಪರಿಸ್ಥಿತಿಗಳು ಸ್ವೀಕಾರಾರ್ಹವಾಗಿವೆ. ಪ್ರಮಾಣಿತ ಐಪಿಎಂ ವಿಧಾನಗಳನ್ನು ಮುಂದುವರಿಸಿ."
};

export default function Weather() {
  const { lang } = useLanguage();
  const [current, setCurrent] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [location, setLocation] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const getTranslation = (text) => {
    if (lang === "kn") {
      return TRANSLATION_MAP[text] || text;
    }
    return text;
  };

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [loc, cur, fc, an] = await Promise.all([
        weatherApi.location(),
        weatherApi.current(),
        weatherApi.forecast(),
        weatherApi.analytics(),
      ]);
      setLocation(loc.data);
      setCurrent(cur.data);
      setForecast(fc.data);
      setAnalytics(an.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load weather data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <h1 className="page-title">{lang === "kn" ? "ಹವಾಮಾನ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್" : "Weather Dashboard"}</h1>
      <p className="page-sub">
        {location 
          ? `${location.city}, ${location.state} (${location.lat}, ${location.lon})` 
          : (lang === "kn" ? "ಬೆಂಗಳೂರು ಕೃಷಿ ಸ್ಥಳ" : "Bangalore farm location")}
      </p>

      <button className="btn btn-primary" onClick={load} disabled={loading} style={{ marginBottom: "1rem" }}>
        {loading 
          ? (lang === "kn" ? "ನವೀಕರಿಸಲಾಗುತ್ತಿದೆ..." : "Refreshing...") 
          : (lang === "kn" ? "ಹವಾಮಾನ ನವೀಕರಿಸಿ" : "Refresh Weather")}
      </button>

      {error && <div className="alert alert-error">{error}</div>}

      {current && (
        <div className="grid-3">
          <div className="card stat-box">
            <div className="value">{Math.round(current.temperature)}°C</div>
            <div className="label">{lang === "kn" ? "ತಾಪಮಾನ" : "Temperature"}</div>
          </div>
          <div className="card stat-box">
            <div className="value">{current.humidity}%</div>
            <div className="label">{lang === "kn" ? "ಆರ್ದ್ರತೆ" : "Humidity"}</div>
          </div>
          <div className="card stat-box">
            <div className="value">{current.wind_speed} m/s</div>
            <div className="label">{lang === "kn" ? "ಗಾಳಿ" : "Wind"}</div>
          </div>
        </div>
      )}

      {analytics && (
        <div className="card">
          <h3>{lang === "kn" ? "ಬೆಳೆ ಆರೋಗ್ಯ ಅಪಾಯದ ವಿಶ್ಲೇಷಣೆ" : "Crop Health Risk Analytics"}</h3>
          <p>
            {lang === "kn" ? "ಒಟ್ಟಾರೆ ಅಪಾಯ: " : "Overall risk: "}
            <span className={`badge badge-${analytics.overall_risk}`}>
              {lang === "kn" 
                ? (analytics.overall_risk === "high" ? "ಹೆಚ್ಚು" : analytics.overall_risk === "medium" ? "ಮಧ್ಯಮ" : "ಕಡಿಮೆ")
                : analytics.overall_risk.toUpperCase()}
            </span>
            {" "}({lang === "kn" ? "ಸ್ಕೋರ್" : "score"} {analytics.risk_score})
          </p>
          <ul style={{ marginTop: "0.75rem", paddingLeft: "1.2rem" }}>
            {analytics.factors?.map((f, i) => (
              <li key={i}>{getTranslation(f)}</li>
            ))}
          </ul>
          <h4 style={{ marginTop: "1rem" }}>{lang === "kn" ? "ಪ್ರತಿ ಬೆಳೆಗೆ ಸಲಹೆಗಳು" : "Per-crop advisories"}</h4>
          <div className="grid-2">
            {Object.entries(analytics.crop_advisories || {}).map(([crop, adv]) => (
              <div key={crop} style={{ padding: "0.5rem 0" }}>
                <strong>{getTranslation(crop)}:</strong> {getTranslation(adv)}
              </div>
            ))}
          </div>
        </div>
      )}

      {forecast.length > 0 && (
        <div className="card">
          <h3>{lang === "kn" ? "೫ ದಿನಗಳ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ" : "5-Day Forecast"}</h3>
          <table>
            <thead>
              <tr>
                <th>{lang === "kn" ? "ದಿನಾಂಕ" : "Date"}</th>
                <th>{lang === "kn" ? "ಕನಿಷ್ಠ/ಗರಿಷ್ಠ °C" : "Min/Max °C"}</th>
                <th>{lang === "kn" ? "ಆರ್ದ್ರತೆ" : "Humidity"}</th>
                <th>{lang === "kn" ? "ಮಳೆ (ಮಿ.ಮೀ)" : "Rain (mm)"}</th>
                <th>{lang === "kn" ? "ಅಪಾಯದ ಮಟ್ಟ" : "Risk"}</th>
              </tr>
            </thead>
            <tbody>
              {forecast.map((d) => (
                <tr key={d.date}>
                  <td>{d.date}</td>
                  <td>{Math.round(d.temp_min)} / {Math.round(d.temp_max)}</td>
                  <td>{d.humidity}%</td>
                  <td>{d.rain_mm?.toFixed(1)}</td>
                  <td>
                    <span className={`badge badge-${d.risk_level}`}>
                      {lang === "kn"
                        ? (d.risk_level === "high" ? "ಹೆಚ್ಚು" : d.risk_level === "medium" ? "ಮಧ್ಯಮ" : "ಕಡಿಮೆ")
                        : d.risk_level}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
