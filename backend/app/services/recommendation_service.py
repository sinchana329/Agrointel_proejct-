from typing import Any, Dict, List, Optional


def build_recommendations(
    disease_result: Optional[Dict[str, Any]] = None,
    weather_analytics: Optional[Dict[str, Any]] = None,
    recent_scans: Optional[List[Dict[str, Any]]] = None,
) -> List[Dict[str, str]]:
    items: List[Dict[str, str]] = []

    if disease_result and disease_result.get("model_loaded"):
        crop = disease_result.get("crop", "")
        disease = disease_result.get("disease", "")
        is_healthy = disease_result.get("is_healthy", True)
        conf = disease_result.get("confidence", 0)

        if not is_healthy:
            items.append({
                "category": "Disease",
                "priority": "high",
                "title": f"{crop}: {disease} detected ({conf}% confidence)",
                "description": disease_result.get("recommendation", "Apply treatment per agronomist advice."),
            })
        else:
            items.append({
                "category": "Disease",
                "priority": "low",
                "title": f"{crop} appears healthy",
                "description": "No immediate treatment required. Schedule weekly leaf inspection.",
            })
    elif disease_result and not disease_result.get("model_loaded"):
        items.append({
            "category": "System",
            "priority": "medium",
            "title": "ML model not available",
            "description": disease_result.get("message", "Train the disease detection model."),
        })

    if weather_analytics:
        risk = weather_analytics.get("overall_risk", "low")
        score = weather_analytics.get("risk_score", 0)
        items.append({
            "category": "Weather",
            "priority": "high" if risk == "high" else "medium" if risk == "medium" else "low",
            "title": f"Weather risk level: {risk.upper()} (score {score})",
            "description": "; ".join(weather_analytics.get("factors", [])[:2]),
        })
        for crop, advisory in weather_analytics.get("crop_advisories", {}).items():
            if "Elevated" in advisory or "risk" in advisory.lower():
                items.append({
                    "category": "Crop Advisory",
                    "priority": "medium",
                    "title": f"{crop} weather advisory",
                    "description": advisory,
                })

    if recent_scans:
        diseases = [s.get("disease", "") for s in recent_scans if not s.get("is_healthy", True)]
        if len(diseases) >= 2:
            items.append({
                "category": "Analytics",
                "priority": "medium",
                "title": "Recurring disease pattern detected",
                "description": f"Recent scans show repeated issues: {', '.join(list(set(diseases))[:3])}. Consider crop rotation.",
            })

    if not items:
        items.append({
            "category": "General",
            "priority": "low",
            "title": "All systems normal",
            "description": "Upload a crop image and refresh weather data for personalized recommendations.",
        })

    return items
