import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.config import get_settings
from app.deps import get_current_user_id

router = APIRouter(prefix="/api/chat", tags=["chat"])


class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    response: str
    provider: str
    model: str


@router.post("", response_model=ChatResponse)
async def chat_with_assistant(
    request: ChatRequest,
    user_id: str = Depends(get_current_user_id)
):
    settings = get_settings()

    api_key = settings.google_api_key or settings.gemini_api_key

    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="Google/Gemini API key missing on the server. Please configure GOOGLE_API_KEY in backend/.env."
        )

    model_name = "gemini-2.5-flash"
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={api_key}"

    headers = {
        "Content-Type": "application/json"
    }

    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": (
                            "System Instruction: You are AgroIntel Assistant helping farmers. "
                            "Answer questions related to agriculture, crop health, weather advice, or best practices. "
                            "If the question is in Kannada, respond in Kannada. If in English, respond in English.\n\n"
                            f"User: {request.message}"
                        )
                    }
                ]
            }
        ]
    }

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                url,
                headers=headers,
                json=payload
            )

            if response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"Google Gemini API error: {response.text}"
                )

            data = response.json()
            reply = data["candidates"][0]["content"]["parts"][0]["text"]

            return ChatResponse(
                response=reply,
                provider="Google Gemini",
                model=model_name
            )

    except Exception as e:
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(
            status_code=500,
            detail=f"Chatbot service error: {str(e)}"
        )