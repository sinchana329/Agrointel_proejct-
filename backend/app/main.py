import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import get_settings
from app.database import get_db
from app.routers import analytics, auth, crops, dashboard, disease, recommendations, weather, chatbot
from app.services.ml_service import load_model

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    missing = settings.validate_required()
    if missing:
        logger.error(
            "Missing required environment variables: %s. "
            "Copy backend/.env.example to backend/.env and fill all values.",
            ", ".join(missing),
        )
    else:
        logger.info("All required environment variables are set.")

    if settings.mongodb_uri:
        try:
            db = get_db()
            await db.command("ping")
            await db.users.create_index("email", unique=True)
            await db.scans.create_index([("user_id", 1), ("created_at", -1)])
            logger.info("MongoDB connected: %s", settings.mongodb_db_name)
        except Exception as exc:
            logger.error("MongoDB connection failed: %s", exc)
    else:
        logger.error("MONGODB_URI is not set.")

    load_model()
    yield


settings = get_settings()
app = FastAPI(
    title=settings.app_name,
    description="AI-Powered Crop Disease & Weather Analytics Platform",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

uploads_path = Path(__file__).resolve().parents[1] / settings.upload_dir
uploads_path.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(uploads_path)), name="uploads")

app.include_router(auth.router)
app.include_router(crops.router)
app.include_router(weather.router)
app.include_router(disease.router)
app.include_router(dashboard.router)
app.include_router(analytics.router)
app.include_router(recommendations.router)
app.include_router(chatbot.router)


@app.get("/")
async def root():
    return {
        "app": settings.app_name,
        "status": "running",
        "docs": "/docs",
        "farm": {
            "city": settings.farm_city,
            "lat": settings.farm_lat,
            "lon": settings.farm_lon,
        },
    }


@app.get("/api/health")
async def health():
    missing = settings.validate_required()
    mongo_ok = False
    if settings.mongodb_uri:
        try:
            await get_db().command("ping")
            mongo_ok = True
        except Exception:
            pass
    from app.services.ml_service import _model

    return {
        "status": "ok" if not missing else "degraded",
        "mongodb": "connected" if mongo_ok else "disconnected",
        "missing_env": missing,
        "model": "loaded" if _model is not None else "not_loaded",
    }


@app.get("/health")
async def health_legacy():
    return await health()
