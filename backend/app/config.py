import logging
from functools import lru_cache
from typing import List

from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict

logger = logging.getLogger(__name__)


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        protected_namespaces=('settings_',),
    )

    app_name: str = "AgroIntel"
    environment: str = "development"
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    jwt_secret: str = Field(
        default="",
        validation_alias=AliasChoices("JWT_SECRET_KEY", "JWT_SECRET"),
    )
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = Field(
        default=1440,
        validation_alias=AliasChoices("ACCESS_TOKEN_EXPIRE_MINUTES", "JWT_EXPIRE_MINUTES"),
    )

    mongodb_uri: str = ""
    mongodb_db_name: str = "agrointel"

    openweather_api_key: str = ""
    openai_api_key: str = ""
    google_api_key: str = Field(
        default="",
        validation_alias=AliasChoices("GOOGLE_API_KEY", "GEMINI_API_KEY", "GEMINI_API_KRY", "google_api_kry"),
    )
    gemini_api_key: str = Field(
        default="",
        validation_alias=AliasChoices("GEMINI_API_KEY", "GOOGLE_API_KEY", "GEMINI_API_KRY", "google_api_kry"),
    )
    openrouter_api_key: str = ""

    farm_city: str = "Bangalore"
    farm_state: str = "Karnataka"
    farm_country: str = "IN"
    farm_lat: float = 12.9716
    farm_lon: float = 77.5946

    model_path: str = "models/crop_disease_model.h5"
    upload_dir: str = "uploads"
    max_upload_mb: int = 10

    @property
    def cors_origin_list(self) -> List[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    def validate_required(self) -> List[str]:
        missing = []
        if not self.jwt_secret:
            missing.append("JWT_SECRET_KEY")
        if not self.mongodb_uri:
            missing.append("MONGODB_URI")
        if not self.openweather_api_key:
            missing.append("OPENWEATHER_API_KEY")
        return missing


@lru_cache
def get_settings() -> Settings:
    return Settings()
