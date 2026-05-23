import base64
import json
import uuid
from datetime import datetime, timezone
from io import BytesIO

from bson import ObjectId
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
import httpx
from PIL import Image

from app.config import get_settings
from app.data.crops import CROP_IDS, CROPS, DISEASE_KN, RECOMMENDATIONS_KN
from app.database import get_db
from app.deps import get_current_user_id
from app.schemas import DiseasePrediction, ScanHistoryItem
from app.services.ml_service import predict_disease, save_upload

router = APIRouter(prefix="/api/disease", tags=["disease"])

def get_kannada_crop_name(crop_id: str) -> str:
    for c in CROPS:
        if c["id"] == crop_id:
            return c.get("name_kn", c["name"])
    return crop_id

@router.post("/predict", response_model=DiseasePrediction)
async def predict(
    crop: str = Form("auto"),
    lang: str = Form("en"),
    file: UploadFile = File(...),
    user_id: str = Depends(get_current_user_id),
):
    settings = get_settings()
    api_key = settings.google_api_key or settings.gemini_api_key
    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Google/Gemini API key is not configured on the server. Please configure GOOGLE_API_KEY in backend/.env."
        )

    content = await file.read()
    max_bytes = settings.max_upload_mb * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(status_code=400, detail=f"File exceeds {settings.max_upload_mb}MB")

    try:
        image = Image.open(BytesIO(content))
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Invalid image file") from exc

    ext = (file.filename or "scan.jpg").split(".")[-1][:5]
    rel_path = save_upload(f"{uuid.uuid4().hex}.{ext}", content)

    # Base64 encode the image
    base64_image = base64.b64encode(content).decode("utf-8")
    mime_type = file.content_type or "image/jpeg"

    # Call Gemini REST API
    model_name = "gemini-2.5-flash"
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={api_key}"
    
    prompt = (
        "You are an expert plant pathologist AI. Analyze this image of a crop leaf.\n"
        "1. Identify the crop and the disease (or if the plant is healthy).\n"
        "2. If the image is not a plant, crop, or leaf, return crop as 'Unknown' and disease as 'Not a Crop/Plant Leaf' and healthy as true.\n"
        "3. Provide symptoms, action steps for the farmer, weather alerts (how humidity/rain/temperature affect the disease), fertilizer suggestions, and prevention tips.\n"
        "4. Provide translations of all text values and lists into Kannada.\n"
        "You must return a JSON object with the exact keys:\n"
        "{\n"
        "  \"crop\": \"Crop name in English\",\n"
        "  \"crop_kn\": \"Crop name in Kannada\",\n"
        "  \"disease\": \"Disease name in English (e.g. 'Healthy' if no disease, or the specific disease name)\",\n"
        "  \"disease_kn\": \"Disease name in Kannada\",\n"
        "  \"confidence\": 0.94,  // float between 0 and 1 representing confidence\n"
        "  \"healthy\": false,   // boolean, true if crop has no disease, false otherwise\n"
        "  \"problem_level\": \"Low\" or \"Medium\" or \"High\" or \"None\",\n"
        "  \"problem_level_kn\": \"ಕಡಿಮೆ\" or \"ಮಧ್ಯಮ\" or \"ಹೆಚ್ಚು\" or \"ಯಾವುದೂ ಇಲ್ಲ\",\n"
        "  \"symptoms\": [\"symptom 1 in English\", \"symptom 2 in English\"],\n"
        "  \"symptoms_kn\": [\"ಲಕ್ಷಣ 1 ಕನ್ನಡದಲ್ಲಿ\", \"ಲಕ್ಷಣ 2 ಕನ್ನಡದಲ್ಲಿ\"],\n"
        "  \"what_to_do\": [\"action 1 in English\", \"action 2 in English\"],\n"
        "  \"what_to_do_kn\": [\"ಕ್ರಮ 1 ಕನ್ನಡದಲ್ಲಿ\", \"ಕ್ರಮ 2 ಕನ್ನಡದಲ್ಲಿ\"],\n"
        "  \"weather_alert\": \"weather alert in English\",\n"
        "  \"weather_alert_kn\": \"ಹವಾಮಾನ ಎಚ್ಚರಿಕೆ ಕನ್ನಡದಲ್ಲಿ\",\n"
        "  \"fertilizer_suggestion\": \"fertilizer suggestion in English\",\n"
        "  \"fertilizer_suggestion_kn\": \"ರಸಗೊಬ್ಬರ ಸಲಹೆ ಕನ್ನಡದಲ್ಲಿ\",\n"
        "  \"prevention_tips\": [\"prevention tip 1 in English\", \"prevention tip 2 in English\"],\n"
        "  \"prevention_tips_kn\": [\"ತಡೆಗಟ್ಟುವ ಸಲಹೆ 1 ಕನ್ನಡದಲ್ಲಿ\", \"ತಡೆಗಟ್ಟುವ ಸಲಹೆ 2 ಕನ್ನಡದಲ್ಲಿ\"]\n"
        "}"
    )

    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "inlineData": {
                            "mimeType": mime_type,
                            "data": base64_image
                        }
                    },
                    {
                        "text": prompt
                    }
                ]
            }
        ],
        "generationConfig": {
            "responseMimeType": "application/json",
            "temperature": 0.2
        }
    }

    try:
        async with httpx.AsyncClient(timeout=45.0) as client:
            resp = await client.post(url, json=payload)
            if resp.status_code != 200:
                raise HTTPException(status_code=502, detail=f"Gemini disease prediction error: {resp.text}")
            
            gemini_data = resp.json()
            try:
                reply_text = gemini_data["candidates"][0]["content"]["parts"][0]["text"]
                res_data = json.loads(reply_text)
            except Exception as parse_err:
                raise HTTPException(status_code=502, detail=f"Failed to parse Gemini model response: {gemini_data}") from parse_err
    except httpx.RequestError as exc:
        raise HTTPException(status_code=503, detail=f"Gemini service unavailable: {exc}")

    # Extract parsed fields
    crop_name = res_data.get("crop", "Unknown")
    crop_kn = res_data.get("crop_kn", "ಅಜ್ಞಾತ")
    disease = res_data.get("disease", "Not a Crop/Plant Leaf")
    disease_kn = res_data.get("disease_kn", "ಬೆಳೆ/ಸಸ್ಯದ ಎಲೆ ಅಲ್ಲ")
    confidence = float(res_data.get("confidence", 0.90))
    healthy = bool(res_data.get("healthy", False))
    problem_level = res_data.get("problem_level", "Medium")
    problem_level_kn = res_data.get("problem_level_kn", "ಮಧ್ಯಮ")
    symptoms = res_data.get("symptoms", [])
    symptoms_kn = res_data.get("symptoms_kn", [])
    what_to_do = res_data.get("what_to_do", [])
    what_to_do_kn = res_data.get("what_to_do_kn", [])
    weather_alert = res_data.get("weather_alert", "No alert.")
    weather_alert_kn = res_data.get("weather_alert_kn", "ಯಾವುದೇ ಎಚ್ಚರಿಕೆ ಇಲ್ಲ.")
    fertilizer_suggestion = res_data.get("fertilizer_suggestion", "N/A")
    fertilizer_suggestion_kn = res_data.get("fertilizer_suggestion_kn", "ಲಭ್ಯವಿಲ್ಲ")
    prevention_tips = res_data.get("prevention_tips", [])
    prevention_tips_kn = res_data.get("prevention_tips_kn", [])

    # Format English report block
    crop_status = "Healthy" if healthy else "Disease Detected"
    conf_pct = int(confidence * 100) if confidence <= 1.0 else int(confidence)
    accuracy_match = f"{conf_pct}% Match"
    
    symptoms_str = "\n".join([f"- {s}" for s in symptoms]) if symptoms else "- None"
    actions_str = "\n".join([f"- {a}" for a in what_to_do]) if what_to_do else "- None"
    tips_str = "\n".join([f"- {t}" for t in prevention_tips]) if prevention_tips else "- None"

    formatted_result = f"🌿 Crop Status:\n{crop_status}\n\n🦠 Disease Name:\n{disease}\n\n📊 Accuracy:\n{accuracy_match}\n\n⚠️ Problem Level:\n{problem_level}\n\n🍂 Symptoms:\n{symptoms_str}\n\n💊 What Farmer Should Do:\n{actions_str}\n\n🌦 Weather Alert:\n{weather_alert}\n\n🌱 Fertilizer Suggestion:\n{fertilizer_suggestion}\n\n✅ Prevention Tips:\n{tips_str}"

    # Format Kannada report block
    crop_status_kn = "ಆರೋಗ್ಯಕರವಾಗಿದೆ" if healthy else "ರೋಗ ಪತ್ತೆಯಾಗಿದೆ"
    accuracy_match_kn = f"{conf_pct}% ಹೊಂದಾಣಿಕೆ"
    
    symptoms_str_kn = "\n".join([f"- {s}" for s in symptoms_kn]) if symptoms_kn else "- ಯಾವುದೂ ಇಲ್ಲ"
    actions_str_kn = "\n".join([f"- {a}" for a in what_to_do_kn]) if what_to_do_kn else "- ಯಾವುದೂ ಇಲ್ಲ"
    tips_str_kn = "\n".join([f"- {t}" for t in prevention_tips_kn]) if prevention_tips_kn else "- ಯಾವುದೂ ಇಲ್ಲ"

    formatted_result_kn = f"🌿 ಬೆಳೆ ಸ್ಥಿತಿ:\n{crop_status_kn}\n\n🦠 ರೋಗದ ಹೆಸರು:\n{disease_kn}\n\n📊 ನಿಖರತೆ:\n{accuracy_match_kn}\n\n⚠️ ಸಮಸ್ಯೆಯ ಮಟ್ಟ:\n{problem_level_kn}\n\n🍂 ರೋಗಲಕ್ಷಣಗಳು:\n{symptoms_str_kn}\n\n💊 ರೈತರು ಮಾಡಬೇಕಾದ ಕ್ರಮಗಳು:\n{actions_str_kn}\n\n🌦 ಹವಾಮಾನ ಎಚ್ಚರಿಕೆ:\n{weather_alert_kn}\n\n🌱 ರಸಗೊಬ್ಬರ ಸಲಹೆ:\n{fertilizer_suggestion_kn}\n\n✅ ತಡೆಗಟ್ಟುವ ಸಲಹೆಗಳು:\n{tips_str_kn}"

    # Fallback recommendations if frontend requests old-style recommendation fields
    recommendation = what_to_do[0] if what_to_do else "No immediate action required."
    recommendation_kn = what_to_do_kn[0] if what_to_do_kn else "ಯಾವುದೇ ತಕ್ಷಣದ ಕ್ರಮದ ಅಗತ್ಯವಿಲ್ಲ."

    db = get_db()
    scan_id = str(ObjectId())
    now = datetime.now(timezone.utc)
    await db.scans.insert_one(
        {
            "_id": scan_id,
            "user_id": user_id,
            "crop": crop_name,
            "crop_id": crop_name.lower().strip(),
            "disease": disease,
            "confidence": confidence,
            "healthy": healthy,
            "image_path": rel_path,
            "created_at": now,
            "formatted_result": formatted_result,
            "formatted_result_kn": formatted_result_kn,
        }
    )

    return DiseasePrediction(
        crop=crop_name,
        crop_kn=crop_kn,
        disease=disease,
        disease_kn=disease_kn,
        confidence=round(confidence, 4),
        healthy=healthy,
        recommendation=recommendation,
        recommendation_kn=recommendation_kn,
        formatted_result=formatted_result,
        formatted_result_kn=formatted_result_kn,
    )


@router.get("/history", response_model=list[ScanHistoryItem])
async def history(user_id: str = Depends(get_current_user_id), limit: int = 20):
    db = get_db()
    cursor = db.scans.find({"user_id": user_id}).sort("created_at", -1).limit(min(limit, 50))
    items = []
    async for doc in cursor:
        crop_id = doc.get("crop_id", "")
        disease = doc["disease"]
        crop_kn = get_kannada_crop_name(crop_id)
        disease_kn = DISEASE_KN.get(disease, disease)
        
        items.append(
            ScanHistoryItem(
                id=doc["_id"],
                crop=doc["crop"],
                crop_kn=crop_kn,
                disease=disease,
                disease_kn=disease_kn,
                confidence=doc["confidence"],
                healthy=doc["healthy"],
                image_url=f"/uploads/{doc.get('image_path', '')}",
                created_at=doc["created_at"],
            )
        )
    return items
