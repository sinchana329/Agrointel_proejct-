import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { analyticsApi } from "../api/client";
import { useLanguage } from "../context/LanguageContext";

const COLORS = ["#2e7d32", "#6b4423", "#66bb6a", "#a67c52", "#1b5e20", "#ef6c00"];

const TRANSLATIONS = {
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
};

export default function Analytics() {
  const { lang } = useLanguage();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    analyticsApi
      .summary()
      .then((res) => setSummary(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load analytics"));
  }, []);

  const translateLabel = (label) => {
    if (lang === "kn") {
      return TRANSLATIONS[label] || label;
    }
    return label;
  };

  const diseaseData = summary
    ? Object.entries(summary.disease_counts || {}).map(([name, value]) => ({
        name: translateLabel(name),
        value,
      }))
    : [];
  const cropData = summary
    ? Object.entries(summary.crop_counts || {}).map(([name, value]) => ({
        name: translateLabel(name),
        value,
      }))
    : [];

  const translateRisk = (risk) => {
    if (lang === "kn") {
      if (risk === "high") return "ಹೆಚ್ಚು";
      if (risk === "medium") return "ಮಧ್ಯಮ";
      if (risk === "low") return "ಕಡಿಮೆ";
    }
    return risk;
  };

  return (
    <div>
      <h1 className="page-title">{lang === "kn" ? "ವಿಶ್ಲೇಷಣೆ" : "Analytics"}</h1>
      <p className="page-sub">
        {lang === "kn" ? "ಸ್ಕ್ಯಾನ್ ಹಿಸ್ಟರಿ ಒಳನೋಟಗಳು ಮತ್ತು ರೋಗಗಳ ಹರಡುವಿಕೆ" : "Scan history insights and disease distribution"}
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      {summary && (
        <>
          <div className="grid-3">
            <div className="card stat-box">
              <div className="value">{summary.total_scans}</div>
              <div className="label">{lang === "kn" ? "ಒಟ್ಟು ಸ್ಕ್ಯಾನ್‌ಗಳು" : "Total Scans"}</div>
            </div>
            <div className="card stat-box">
              <div className="value">{Object.keys(summary.crop_counts || {}).length}</div>
              <div className="label">{lang === "kn" ? "ಸ್ಕ್ಯಾನ್ ಮಾಡಿದ ಬೆಳೆಗಳು" : "Crops Scanned"}</div>
            </div>
            <div className="card stat-box">
              <div className="value">{translateRisk(summary.weather_risk) || "—"}</div>
              <div className="label">{lang === "kn" ? "ಹವಾಮಾನ ಅಪಾಯ" : "Weather Risk"}</div>
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <h3>{lang === "kn" ? "ರೋಗಗಳ ಹರಡುವಿಕೆ" : "Disease Distribution"}</h3>
              {diseaseData.length ? (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={diseaseData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-25} textAnchor="end" height={70} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#2e7d32" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p>{lang === "kn" ? "ಯಾವುದೇ ಸ್ಕ್ಯಾನ್ ಡೇಟಾ ಇಲ್ಲ." : "No scan data yet."}</p>
              )}
            </div>
            <div className="card">
              <h3>{lang === "kn" ? "ಬೆಳೆ ಸ್ಕ್ಯಾನ್ ವಿಭಜನೆ" : "Crop Scan Breakdown"}</h3>
              {cropData.length ? (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={cropData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                      {cropData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p>{lang === "kn" ? "ಯಾವುದೇ ಸ್ಕ್ಯಾನ್ ಡೇಟಾ ಇಲ್ಲ." : "No scan data yet."}</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
