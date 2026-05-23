from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional

from bson import ObjectId
from jose import JWTError, jwt
from passlib.context import CryptContext

from app.config import get_settings
from app.database import get_database

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def create_access_token(data: Dict[str, Any]) -> str:
    settings = get_settings()
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=settings.jwt_expire_minutes
    )
    to_encode.update({"exp": expire})
    return jwt.encode(
        to_encode,
        settings.jwt_secret,
        algorithm=settings.jwt_algorithm,
    )


def decode_token(token: str) -> Optional[Dict[str, Any]]:
    settings = get_settings()
    try:
        return jwt.decode(
            token,
            settings.jwt_secret,
            algorithms=[settings.jwt_algorithm],
        )
    except JWTError:
        return None


async def get_user_by_email(email: str) -> Optional[Dict[str, Any]]:
    db = get_database()
    if db is None:
        return None
    return await db.users.find_one({"email": email.lower()})


async def get_user_by_id(user_id: str) -> Optional[Dict[str, Any]]:
    db = get_database()
    if db is None:
        return None
    try:
        return await db.users.find_one({"_id": ObjectId(user_id)})
    except Exception:
        return None


async def create_user(
    full_name: str,
    email: str,
    password: str,
    farm_name: Optional[str] = None,
) -> Dict[str, Any]:
    db = get_database()
    if db is None:
        raise RuntimeError("Database not connected. Set MONGODB_URI in .env")
    doc = {
        "full_name": full_name,
        "email": email.lower(),
        "password_hash": hash_password(password),
        "farm_name": farm_name,
        "created_at": datetime.now(timezone.utc),
    }
    result = await db.users.insert_one(doc)
    doc["_id"] = result.inserted_id
    return doc


def user_to_response(user: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "id": str(user["_id"]),
        "full_name": user["full_name"],
        "email": user["email"],
        "farm_name": user.get("farm_name"),
        "created_at": user["created_at"],
    }
