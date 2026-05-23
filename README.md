# AgroIntel — AI-Powered Crop Disease & Weather Analytics Platform

**CSE Final Year Project** | Python (FastAPI) + React (Vite) + MongoDB + TensorFlow Transfer Learning

AgroIntel helps farmers detect crop diseases from leaf images and monitor weather-based farming risks for **Tomato, Potato, Corn, Rice, and Wheat** — default location **Bangalore, India**.

---

## Project Structure

```
AgroIntel/
├── backend/                 # FastAPI REST API
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── dependencies.py
│   │   ├── models/schemas.py
│   │   ├── routers/       # auth, disease, weather, analytics, recommendations
│   │   └── services/        # ML, OpenCV, OpenWeather, JWT
│   ├── models/              # plant_disease_model.keras (after training)
│   ├── scripts/seed_demo.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/                # React dashboard (earth brown + green theme)
├── ml_training/train_model.py
├── docker-compose.yml       # MongoDB
└── README.md
```

---

## Prerequisites (Windows)

| Tool | Version |
|------|---------|
| Python | 3.11+ |
| Node.js | 22+ |
| MongoDB | Local via Docker OR MongoDB Atlas |
| OpenWeatherMap API key | Free tier at https://openweathermap.org/api |

---

## Step 1 — Environment Variables

### Backend (`backend/.env`)

Copy `backend/.env.example` → `backend/.env` and fill **every** variable:

| Variable | Description |
|----------|-------------|
| `JWT_SECRET_KEY` | Random secret: `python -c "import secrets; print(secrets.token_hex(32))"` |
| `MONGODB_URI` | `mongodb://localhost:27017` (local) or Atlas connection string |
| `MONGODB_DB_NAME` | Database name, e.g. `agrointel` |
| `OPENWEATHER_API_KEY` | From OpenWeatherMap dashboard |
| `FARM_CITY` | Default: `Bangalore` |
| `FARM_LAT` / `FARM_LON` | Default: `12.9716` / `77.5946` |
| `CORS_ORIGINS` | `http://localhost:5173` |

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` → `frontend/.env`:

| Variable | Value |
|----------|-------|
| `VITE_API_URL` | `http://localhost:8000` |

---

## Step 2 — Start MongoDB

**Option A — Docker (recommended)**

```powershell
cd C:\Users\HP\Desktop\AgroIntel
docker-compose up -d
```

**Option B — MongoDB Atlas**

1. Create free cluster at https://www.mongodb.com/atlas  
2. Create database user → Network Access (allow your IP)  
3. Copy connection string into `MONGODB_URI`

---

## Step 3 — Backend Setup

```powershell
cd C:\Users\HP\Desktop\AgroIntel\backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
# Edit .env with your keys, then:
python scripts\seed_demo.py
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API docs: http://localhost:8000/docs  
Health check: http://localhost:8000/api/health

---

## Step 4 — Train ML Model

```powershell
cd C:\Users\HP\Desktop\AgroIntel
.\backend\venv\Scripts\activate
pip install tensorflow
python ml_training\train_model.py
```

- Default uses **synthetic demo data** (fast, for viva demo).  
- For real accuracy: download PlantVillage images into `ml_training/data/<class_name>/` folders matching labels in `train_model.py`, set `USE_SYNTHETIC=0`, re-run training.

Output: `backend/models/plant_disease_model.keras`

---

## Step 5 — Frontend Setup

```powershell
cd C:\Users\HP\Desktop\AgroIntel\frontend
copy .env.example .env
npm install
npm run dev
```

Open: http://localhost:5173

**Demo login** (after seed): `demo@agrointel.in` / `demo1234`

---

## Viva Demo Flow

1. **Login** with demo account or register new user  
2. **Home** — show weather stats, system health (MongoDB + model status)  
3. **Disease Detection** — upload leaf image → show crop, disease, confidence, recommendation  
4. **Weather** — Bangalore current + 5-day forecast + risk analytics  
5. **Analytics** — bar/pie charts from scan history  
6. **Recommendations** — combined disease + weather advice  
7. **History** — MongoDB scan records  

---

## API Endpoints

| Method | Endpoint | Auth |
|--------|----------|------|
| POST | `/api/auth/register` | No |
| POST | `/api/auth/login` | No |
| GET | `/api/auth/me` | JWT |
| POST | `/api/disease/predict` | JWT |
| POST | `/api/disease/preprocess` | JWT |
| GET | `/api/weather/current` | No |
| GET | `/api/weather/forecast` | No |
| GET | `/api/weather/analytics` | No |
| GET | `/api/analytics/summary` | JWT |
| GET | `/api/analytics/history` | JWT |
| GET | `/api/recommendations/` | JWT |

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `Missing JWT_SECRET_KEY` in logs | Fill `backend/.env` |
| MongoDB disconnected | Start Docker MongoDB or fix Atlas URI |
| Weather 503 | Add valid `OPENWEATHER_API_KEY` (wait ~10 min after signup) |
| Model not loaded | Run `python ml_training/train_model.py` |
| CORS error | Match `CORS_ORIGINS` with frontend URL |

---

## Tech Stack Summary

- **Backend:** FastAPI, Motor (async MongoDB), JWT/bcrypt, OpenCV, TensorFlow/Keras MobileNetV2  
- **Frontend:** React 18, Vite, Axios, Recharts, responsive earth-green UI  
- **ML:** Transfer learning, OpenCV preprocessing (resize, denoise, normalize)  
- **Weather:** OpenWeatherMap current + forecast + crop risk engine  

---

## License

Academic project — CSE Final Year.
