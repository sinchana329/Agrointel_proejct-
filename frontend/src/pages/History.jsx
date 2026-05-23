import { useEffect, useState } from "react";
import { diseaseApi } from "../api/client";
import { useLanguage } from "../context/LanguageContext";

export default function History() {
  const { t, lang } = useLanguage();
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    diseaseApi
      .history()
      .then((res) => setHistory(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load history"));
  }, []);

  return (
    <div>
      <h1 className="page-title">{t("history.title")}</h1>
      <p className="page-sub">
        {lang === "kn"
          ? "ಮೊಂಗೋಡಿಬಿಯಲ್ಲಿ ಸಂಗ್ರಹಿಸಲಾದ ರೋಗ ಪತ್ತೆಹಚ್ಚುವಿಕೆಯ ಇತಿಹಾಸ"
          : "Disease detection scans stored in MongoDB"}
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {history.length ? (
          <table>
            <thead>
              <tr>
                <th>{lang === "kn" ? "ದಿನಾಂಕ" : "Date"}</th>
                <th>{t("result.crop")}</th>
                <th>{t("result.disease")}</th>
                <th>{t("result.confidence")}</th>
                <th>{lang === "kn" ? "ಸ್ಥಿತಿ" : "Status"}</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.id}>
                  <td>{new Date(h.created_at).toLocaleString()}</td>
                  <td>{lang === "kn" ? h.crop_kn : h.crop}</td>
                  <td>{lang === "kn" ? h.disease_kn : h.disease}</td>
                  <td>{h.confidence <= 1 ? Math.round(h.confidence * 100) : h.confidence}%</td>
                  <td>
                    <span className={`badge badge-${h.healthy ? "low" : "high"}`}>
                      {h.healthy ? t("common.healthy") : t("common.infected")}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>{t("history.empty")}</p>
        )}
      </div>
    </div>
  );
}
