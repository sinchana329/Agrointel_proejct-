"""
Seed demo user and sample scans.
Run from backend/: python scripts/seed_demo.py
"""
import asyncio
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from bson import ObjectId

from app.auth.password import hash_password
from app.config import get_settings
from app.database import get_client, get_db


async def seed():
    settings = get_settings()
    if not settings.mongodb_uri:
        print("ERROR: Set MONGODB_URI in backend/.env")
        return

    db = get_db()
    email = "demo@agrointel.in"
    existing = await db.users.find_one({"email": email})
    if existing:
        user_id = existing["_id"]
        print(f"Demo user exists: {email}")
    else:
        user_id = str(ObjectId())
        await db.users.insert_one({
            "_id": user_id,
            "name": "Demo Farmer",
            "email": email,
            "password_hash": hash_password("demo1234"),
            "created_at": datetime.now(timezone.utc),
        })
        print(f"Created demo user: {email} / password: demo1234")

    count = await db.scans.count_documents({"user_id": user_id})
    if count == 0:
        samples = [
            ("Tomato", "Early Blight", 0.87, False),
            ("Potato", "Healthy", 0.92, True),
            ("Corn", "Common Rust", 0.78, False),
            ("Rice", "Brown Spot", 0.81, False),
            ("Wheat", "Healthy", 0.94, True),
        ]
        for crop, disease, conf, healthy in samples:
            await db.scans.insert_one({
                "_id": str(ObjectId()),
                "user_id": user_id,
                "crop": crop,
                "crop_id": crop.lower(),
                "disease": disease,
                "confidence": conf,
                "healthy": healthy,
                "image_path": "demo_sample.jpg",
                "created_at": datetime.now(timezone.utc),
            })
        print(f"Inserted {len(samples)} sample scans")
    else:
        print(f"Scans already exist ({count})")

    get_client().close()
    print("Seed complete.")


if __name__ == "__main__":
    asyncio.run(seed())
