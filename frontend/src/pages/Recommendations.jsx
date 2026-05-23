import { useEffect, useState } from "react";
import { recommendationsApi } from "../api/client";
import { useLanguage } from "../context/LanguageContext";

const TRANSLATION_MAP = {
  // Crops
  "Tomato": "ಟೊಮೆಟೊ",
  "Potato": "ಆಲೂಗಡ್ಡೆ",
  "Corn": "ಮೆಕ್ಕೆಜೋಳ",
  "Rice": "ಭತ್ತ (ಅಕ್ಕಿ)",
  "Wheat": "ಗೋಧಿ",
  // Diseases
  "Healthy": "ಆರೋಗ್ಯಕರ",
  "Early Blight": "ಅರ್ಲಿ ಬ್ಲೈಟ್",
  "Late Blight": "ಲೇಟ್ ಬ್ಲೈಟ್",
  "Leaf Mold": "ಎಲೆ ಬೂಷ್ಟು",
  "Brown Spot": "ಕಂದು ಚುಕ್ಕೆ",
  "Leaf Blast": "ಎಲೆ ಬ್ಲಾಸ್ಟ್",
  "Gray Leaf Spot": "ಬೂದು ಎಲೆ ಚುಕ್ಕೆ",
  "Common Rust": "ರಸ್ಟ್ ರೋಗ",
  "Bacterial Blight": "ಬ್ಯಾಕ್ಟೀರಿಯಲ್ ಬ್ಲೈಟ್",
  "Leaf Curl": "ಎಲೆ ಮುದುಡು",
  // Categories
  "Disease": "ರೋಗ ನಿರ್ವಹಣೆ",
  "System": "ಸಿಸ್ಟಮ್",
  "Weather": "ಹವಾಮಾನ ವಿಶ್ಲೇಷಣೆ",
  "Crop Advisory": "ಬೆಳೆ ಸಲಹೆ",
  "Analytics": "ವಿಶ್ಲೇಷಣೆ",
  "General": "ಸಾಮಾನ್ಯ",
  // Priorities
  "high": "ಹೆಚ್ಚು",
  "medium": "ಮಧ್ಯಮ",
  "low": "ಕಡಿಮೆ",
  // Titles & Descriptions
  "ML model not available": "ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ ಮಾದರಿ ಲಭ್ಯವಿಲ್ಲ",
  "Train the disease detection model.": "ರೋಗ ಪತ್ತೆಹಚ್ಚುವಿಕೆ ಮಾದರಿಯನ್ನು ತರಬೇತಿಗೊಳಿಸಿ.",
  "All systems normal": "ಎಲ್ಲಾ ವ್ಯವಸ್ಥೆಗಳು ಸಹಜವಾಗಿವೆ",
  "Upload a crop image and refresh weather data for personalized recommendations.": 
    "ವೈಯಕ್ತಿಕಗೊಳಿಸಿದ ಶಿಫಾರಸುಗಳಿಗಾಗಿ ಬೆಳೆಯ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಮತ್ತು ಹವಾಮಾನ ಡೇಟಾವನ್ನು ನವೀಕರಿಸಿ.",
  "No immediate treatment required. Schedule weekly leaf inspection.": 
    "ತಕ್ಷಣದ ಚಿಕಿತ್ಸೆ ಅಗತ್ಯವಿಲ್ಲ. ವಾರಕ್ಕೊಮ್ಮೆ ಎಲೆಗಳ ಪರಿಶೀಲನೆ ನಡೆಸಿ.",
  "Tomato weather advisory": "ಟೊಮೆಟೊ ಹವಾಮಾನ ಸಲಹೆ",
  "Potato weather advisory": "ಆಲೂಗಡ್ಡೆ ಹವಾಮಾನ ಸಲಹೆ",
  "Corn weather advisory": "ಮೆಕ್ಕೆಜೋಳ ಹವಾಮಾನ ಸಲಹೆ",
  "Rice weather advisory": "ಭತ್ತದ ಹವಾಮಾನ ಸಲಹೆ",
  "Wheat weather advisory": "ಗೋಧಿ ಹವಾಮಾನ ಸಲಹೆ",
  // Weather Factors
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
    "ತಂಪಾದ ವಾತಾವರಣ — ಕೆಳಗಿನ ಎಲೆಗಳಲ್ಲಿ ರಸ್ಟ್ ರೋಗಕ್ಕಾಗಿ ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡಿ."
};

export default function Recommendations() {
  const { lang } = useLanguage();
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    recommendationsApi
      .list()
      .then((res) => setItems(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load recommendations"));
  }, []);

  const translateTitle = (title) => {
    if (lang !== "kn") return title;

    // "Weather risk level: HIGH (score 45)"
    if (title.startsWith("Weather risk level:")) {
      const parts = title.match(/Weather risk level:\s*(\w+)\s*\(score\s*([\d.]+)\)/i);
      if (parts) {
        const risk = parts[1].toLowerCase();
        const score = parts[2];
        const riskKn = TRANSLATION_MAP[risk] || risk;
        return `ಹವಾಮಾನ ಅಪಾಯದ ಮಟ್ಟ: ${riskKn} (ಸ್ಕೋರ್ ${score})`;
      }
    }

    // "Tomato: Early Blight detected (85% confidence)"
    const diseaseMatch = title.match(/(Tomato|Potato|Corn|Rice|Wheat):\s*([a-zA-Z\s]+)\s*detected\s*\((\d+)%\s*confidence\)/i);
    if (diseaseMatch) {
      const crop = TRANSLATION_MAP[diseaseMatch[1]] || diseaseMatch[1];
      const disease = TRANSLATION_MAP[diseaseMatch[2].trim()] || diseaseMatch[2];
      const conf = diseaseMatch[3];
      return `${crop}: ${disease} ಪತ್ತೆಯಾಗಿದೆ (${conf}% ನಿಖರತೆ)`;
    }

    // "Tomato appears healthy"
    const healthyMatch = title.match(/(Tomato|Potato|Corn|Rice|Wheat)\s*appears\s*healthy/i);
    if (healthyMatch) {
      const crop = TRANSLATION_MAP[healthyMatch[1]] || healthyMatch[1];
      return `${crop} ಆರೋಗ್ಯಕರವಾಗಿದೆ ಎಂದು ತೋರುತ್ತದೆ`;
    }

    return TRANSLATION_MAP[title] || title;
  };

  const translateDescription = (desc) => {
    if (lang !== "kn") return desc;

    // Semi-colon separated list of weather factors
    if (desc.includes(";")) {
      return desc.split(";").map(part => TRANSLATION_MAP[part.trim()] || part.trim()).join("; ");
    }

    // "Recent scans show repeated issues..."
    if (desc.startsWith("Recent scans show repeated issues:")) {
      const match = desc.match(/Recent scans show repeated issues:\s*(.*?)\.\s*Consider crop rotation\./i);
      if (match) {
        const diseases = match[1].split(",").map(d => TRANSLATION_MAP[d.trim()] || d.trim()).join(", ");
        return `ಇತ್ತೀಚಿನ ಸ್ಕ್ಯಾನ್‌ಗಳು ಪುನರಾವರ್ತಿತ ಸಮಸ್ಯೆಗಳನ್ನು ತೋರಿಸುತ್ತವೆ: ${diseases}. ಬೆಳೆ ಸರದಿಯನ್ನು ಪರಿಗಣಿಸಿ.`;
      }
    }

    return TRANSLATION_MAP[desc] || desc;
  };

  return (
    <div>
      <h1 className="page-title">{lang === "kn" ? "ಶಿಫಾರಸುಗಳು" : "Recommendations"}</h1>
      <p className="page-sub">
        {lang === "kn"
          ? "ರೋಗ ಸ್ಕ್ಯಾನ್‌ಗಳು ಮತ್ತು ಹವಾಮಾನ ವಿಶ್ಲೇಷಣೆಯಿಂದ ಸ್ವಯಂಚಾಲಿತ ಸಲಹೆಗಳು"
          : "Automated advice from disease scans and weather analytics"}
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      {items.map((item, i) => (
        <div className="card" key={i}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3>{translateTitle(item.title)}</h3>
            <span className={`badge badge-${item.priority === "high" ? "high" : item.priority === "medium" ? "medium" : "low"}`}>
              {lang === "kn" ? TRANSLATION_MAP[item.priority] || item.priority : item.priority}
            </span>
          </div>
          <p style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
            {lang === "kn" ? TRANSLATION_MAP[item.category] || item.category : item.category}
          </p>
          <p style={{ marginTop: "0.5rem" }}>{translateDescription(item.description)}</p>
        </div>
      ))}

      {!items.length && !error && (
        <div className="card">
          <p>
            {lang === "kn"
              ? "ಯಾವುದೇ ಶಿಫಾರಸುಗಳಿಲ್ಲ. ದಯವಿಟ್ಟು ಮೊದಲು ಬೆಳೆ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಅಥವಾ ಹವಾಮಾನವನ್ನು ನವೀಕರಿಸಿ."
              : "No recommendations yet. Run a disease scan or refresh weather data."}
          </p>
        </div>
      )}
    </div>
  );
}
