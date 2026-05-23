import { useEffect, useRef, useState } from "react";
import { diseaseApi } from "../api/client";
import { useLanguage } from "../context/LanguageContext";

const CROPS = [
  { id: "tomato", name: "Tomato", name_kn: "ಟೊಮೆಟೊ" },
  { id: "potato", name: "Potato", name_kn: "ಆಲೂಗಡ್ಡೆ" },
  { id: "corn", name: "Corn", name_kn: "ಮೆಕ್ಕೆಜೋಳ" },
  { id: "rice", name: "Rice", name_kn: "ಭತ್ತ (ಅಕ್ಕಿ)" },
  { id: "wheat", name: "Wheat", name_kn: "ಗೋಧಿ" },
];

export default function Disease() {
  const { t, lang } = useLanguage();
  const [crop, setCrop] = useState("tomato");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef();
  const videoRef = useRef();
  const [cameraOn, setCameraOn] = useState(false);

  useEffect(() => {
    diseaseApi.crops().catch(() => null);
  }, []);

  const handleFile = (f) => {
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    setError("");
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraOn(true);
      }
    } catch {
      setError(lang === "kn" ? "ಕ್ಯಾಮೆರಾ ಪ್ರವೇಶವನ್ನು ನಿರಾಕರಿಸಲಾಗಿದೆ" : "Camera access denied or unavailable");
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      handleFile(new File([blob], "capture.jpg", { type: "image/jpeg" }));
      stopCamera();
    }, "image/jpeg");
  };

  const stopCamera = () => {
    const video = videoRef.current;
    if (video?.srcObject) {
      video.srcObject.getTracks().forEach((t) => t.stop());
      video.srcObject = null;
    }
    setCameraOn(false);
  };

  const predict = async () => {
    if (!file) {
      setError(lang === "kn" ? "ದಯವಿಟ್ಟು ಮೊದಲು ಚಿತ್ರವನ್ನು ಆಯ್ಕೆಮಾಡಿ" : "Select or capture an image first");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await diseaseApi.predict(file, "auto", lang);
      const d = res.data;
      setResult({
        model_loaded: true,
        crop: d.crop,
        crop_kn: d.crop_kn,
        disease: d.disease,
        disease_kn: d.disease_kn,
        confidence: d.confidence <= 1 ? Math.round(d.confidence * 100) : d.confidence,
        is_healthy: d.healthy,
        recommendation: d.recommendation,
        recommendation_kn: d.recommendation_kn,
        formatted_result: d.formatted_result,
        formatted_result_kn: d.formatted_result_kn,
      });
    } catch (err) {
      setError(err.response?.data?.detail || "Prediction failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="page-title">{t("disease.title")}</h1>
      <p className="page-sub">
        {lang === "kn" 
          ? "ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ — ಜಿಮಿನಿ ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆಯಿಂದ ಬೆಳೆ ಮತ್ತು ರೋಗ ಸ್ವಯಂಚಾಲಿತ ಪತ್ತೆ" 
          : "Upload a leaf image — Automatic crop & disease identification via Gemini AI"}
      </p>

      {error && <div className="alert alert-error">{typeof error === "string" ? error : JSON.stringify(error)}</div>}

      <div className="grid-2">
        <div className="card">
          <div
            className="upload-zone"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFile(e.dataTransfer.files[0]);
            }}
          >
            <p>{lang === "kn" ? "ಎಲೆಯ ಚಿತ್ರವನ್ನು ಎಳೆಯಿರಿ ಅಥವಾ ಇಲ್ಲಿ ಕ್ಲಿಕ್ ಮಾಡಿ" : "Click or drag & drop leaf image"}</p>
            <input ref={inputRef} type="file" accept="image/*" hidden onChange={(e) => handleFile(e.target.files[0])} />
          </div>
          {preview && <img src={preview} alt="Preview" className="preview-img" />}
          <div style={{ marginTop: "1rem", display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <button className="btn btn-primary" onClick={predict} disabled={loading || !file}>
              {loading ? (lang === "kn" ? "ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ..." : "Analyzing...") : t("disease.predict")}
            </button>
            {!cameraOn ? (
              <button className="btn btn-outline" type="button" onClick={startCamera}>
                {lang === "kn" ? "ಕ್ಯಾಮೆರಾ ಬಳಸಿ" : "Use Camera"}
              </button>
            ) : (
              <>
                <button className="btn btn-secondary" type="button" onClick={capturePhoto}>
                  {lang === "kn" ? "ಚಿತ್ರ ಸೆರೆಹಿಡಿಯಿರಿ" : "Capture"}
                </button>
                <button className="btn btn-outline" type="button" onClick={stopCamera}>
                  {lang === "kn" ? "ನಿಲ್ಲಿಸಿ" : "Stop"}
                </button>
              </>
            )}
          </div>
          {cameraOn && (
            <video ref={videoRef} autoPlay playsInline style={{ width: "100%", marginTop: "1rem", borderRadius: 8 }} />
          )}
        </div>

        <div className="card">
          <h3>{lang === "kn" ? "ವಿಶ್ಲೇಷಣೆ ಫಲಿತಾಂಶ" : "Prediction Result"}</h3>
          {!result && (
            <p style={{ color: "var(--muted)" }}>
              {lang === "kn" ? "ವಿಶ್ಲೇಷಣೆಯ ನಂತರ ಫಲಿತಾಂಶಗಳು ಇಲ್ಲಿ ಗೋಚರಿಸುತ್ತವೆ." : "Results appear here after analysis."}
            </p>
          )}
          {result && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div 
                className="report-text" 
                style={{ 
                  whiteSpace: "pre-line", 
                  fontFamily: "inherit",
                  fontSize: "1.05rem",
                  lineHeight: "1.8",
                  color: "var(--text)",
                  background: "rgba(46, 125, 50, 0.04)",
                  padding: "1.5rem",
                  borderRadius: "12px",
                  borderLeft: "4px solid var(--green-mid)",
                }}
              >
                {lang === "kn" ? result.formatted_result_kn : result.formatted_result}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
