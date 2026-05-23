import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const client = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem("agrointel_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default client;

export const authApi = {
  register: (data) =>
    client.post("/api/auth/register", {
      name: data.full_name || data.name,
      email: data.email,
      password: data.password,
    }),
  login: (data) => client.post("/api/auth/login", data),
  me: () => client.get("/api/auth/me"),
};

export const diseaseApi = {
  predict: (file, crop, lang = "en") => {
    const form = new FormData();
    form.append("file", file);
    form.append("crop", crop);
    form.append("lang", lang);
    return client.post("/api/disease/predict", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  history: () => client.get("/api/disease/history"),
  crops: () => client.get("/api/crops"),
};

export const weatherApi = {
  current: () => client.get("/api/weather/current"),
  forecast: () => client.get("/api/weather/forecast"),
  analytics: () => client.get("/api/weather/analytics"),
  location: () => client.get("/api/weather/location"),
};

export const analyticsApi = {
  summary: () => client.get("/api/analytics/summary"),
  history: () => client.get("/api/analytics/history"),
};

export const dashboardApi = {
  stats: () => client.get("/api/dashboard"),
};

export const recommendationsApi = {
  list: () => client.get("/api/recommendations/"),
};

export const healthApi = {
  check: () => client.get("/api/health"),
};

export const chatApi = {
  send: (message) => client.post("/api/chat", { message }),
};
