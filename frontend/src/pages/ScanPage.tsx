import { FormEvent, useEffect, useState } from "react";
import { Crop, Prediction, ScanItem, api } from "../api/client";
import { useLanguage } from "../context/LanguageContext";

export default function ScanPage() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [cropId, setCropId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<Prediction | null>(null);
  const [history, setHistory] = useState<ScanItem[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { t, lang } = useLanguage();

  useEffect(() => {
    api.crops().then((c) => {
      setCrops(c);
      if (c.length) setCropId(c[0].id);
    });
    api.history().then(setHistory).catch(() => {});
  }, []);

  const onFile = (f: File | null) => {
    setFile(f);
    setResult(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(f ? URL.createObjectURL(f) : null);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file || !cropId) return;
    setError("");
    setLoading(true);
    try {
      const pred = await api.predict(cropId, file);
      setResult(pred);
      const hist = await api.history();
      setHistory(hist);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Scan failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>{t('disease.title')}</h1>
      <p className="muted">{t('dash.upload')}</p>

      <div className="grid-2" style={{ marginTop: "1rem" }}>
        <form className="card" onSubmit={onSubmit}>
          <label className="label">{t('disease.select')}</label>
          <select className="input" value={cropId} onChange={(e) => setCropId(e.target.value)}>
            {crops.map((c) => (
              <option key={c.id} value={c.id}>
                {lang === 'kn' ? (c as any).name_kn || c.name : c.name}
              </option>
            ))}
          </select>
          <label className="label">{t('disease.upload')}</label>
          <input
            className="input"
            type="file"
            accept="image/*"
            onChange={(e) => onFile(e.target.files?.[0] ?? null)}
            required
          />
          {preview && <img src={preview} alt="Preview" style={{ maxWidth: "100%", borderRadius: 8, marginTop: "1rem" }} />}
          {error && <p className="error">{error}</p>}
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ marginTop: "1rem" }}>
            {loading ? "Analyzing…" : t('disease.predict')}
          </button>
        </form>

        {result && (
          <div className="card result-card">
            <h3>Result</h3>
            <p>
              <strong>{t('result.crop')}:</strong> {lang === 'kn' ? result.crop_kn : result.crop}
            </p>
            <p style={{ fontSize: "1.25rem", margin: "1rem 0" }}>
              <strong>{t('result.disease')}:</strong> {lang === 'kn' ? result.disease_kn : result.disease}{" "}
              <span className={result.healthy ? "badge badge-healthy" : "badge badge-alert"}>
                {(result.confidence * 100).toFixed(1)}%
              </span>
            </p>
            <div>
              <strong>{t('result.recommendation')}:</strong>
              <p className="muted" style={{ marginTop: "0.5rem" }}>
                {lang === 'kn' ? result.recommendation_kn : result.recommendation}
              </p>
            </div>
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="card" style={{ marginTop: "1rem" }}>
          <h3>{t('history.title')}</h3>
          <ul style={{ listStyle: "none", padding: 0 }}>
            {history.map((h) => (
              <li key={h.id} style={{ padding: "0.8rem 0", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                <strong>{lang === 'kn' ? h.crop_kn : h.crop}</strong> — {lang === 'kn' ? h.disease_kn : h.disease}
                <br/>
                <small className="muted">{new Date(h.created_at).toLocaleString()}</small>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
