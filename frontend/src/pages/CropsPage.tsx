import { useEffect, useState } from "react";
import { Crop, api } from "../api/client";

export default function CropsPage() {
  const [crops, setCrops] = useState<Crop[]>([]);

  useEffect(() => {
    api.crops().then(setCrops);
  }, []);

  return (
    <div>
      <h1>Crop guide</h1>
      <p className="muted">Five crops tuned for Bangalore & Karnataka seasons</p>
      <div className="grid-2" style={{ marginTop: "1rem" }}>
        {crops.map((c) => (
          <article key={c.id} className="card">
            <h3>{c.name}</h3>
            <p>
              <strong>Season:</strong> {c.season}
            </p>
            <p>
              <strong>Water:</strong> {c.water_need}
            </p>
            <p>
              <strong>Soil:</strong> {c.soil}
            </p>
            <p>
              <strong>Tracked diseases:</strong> {c.diseases.join(", ")}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
