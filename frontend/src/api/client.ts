const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export function getToken(): string | null {
  return localStorage.getItem("agrointel_token");
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem("agrointel_token", token);
  else localStorage.removeItem("agrointel_token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    const detail = err.detail;
    const msg = Array.isArray(detail)
      ? detail.map((d: { msg?: string }) => d.msg).join(", ")
      : typeof detail === "string"
        ? detail
        : res.statusText;
    throw new Error(msg || "Request failed");
  }
  return res.json() as Promise<T>;
}

export const api = {
  register: (body: { name: string; email: string; password: string }) =>
    request<{ access_token: string; user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  login: (body: { email: string; password: string }) =>
    request<{ access_token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  dashboard: () => request<Dashboard>("/dashboard"),
  crops: () => request<Crop[]>("/crops"),
  weather: () => request<Weather>("/weather"),
  predict: (crop: string, file: File) => {
    const form = new FormData();
    form.append("crop", crop);
    form.append("file", file);
    return request<Prediction>("/disease/predict", { method: "POST", body: form });
  },
  history: () => request<ScanItem[]>("/disease/history"),
};

export type User = { id: string; name: string; email: string; created_at: string };
export type Crop = {
  id: string;
  name: string;
  season: string;
  water_need: string;
  soil: string;
  diseases: string[];
};
export type Weather = {
  city: string;
  temp_c: number;
  humidity: number;
  description: string;
  wind_speed: number;
  icon?: string;
};
export type Prediction = {
  crop: string;
  crop_kn: string;
  disease: string;
  disease_kn: string;
  confidence: number;
  healthy: boolean;
  recommendation: string;
  recommendation_kn: string;
};
export type ScanItem = {
  id: string;
  crop: string;
  crop_kn: string;
  disease: string;
  disease_kn: string;
  confidence: number;
  healthy: boolean;
  image_url?: string;
  created_at: string;
};
export type Dashboard = {
  total_scans: number;
  recent_scans: ScanItem[];
  weather: Weather | null;
  crops_supported: string[];
};

export { API_URL };
