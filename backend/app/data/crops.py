CROPS = [
    {
        "id": "tomato",
        "name": "Tomato",
        "name_kn": "ಟೊಮೆಟೊ",
        "season": "Year-round (rabi lean in Bangalore)",
        "water_need": "Moderate; drip irrigation recommended",
        "soil": "Well-drained loamy soil, pH 6.0–6.8",
        "diseases": ["Early Blight", "Late Blight", "Leaf Mold", "Healthy"],
    },
    {
        "id": "potato",
        "name": "Potato",
        "name_kn": "ಆಲೂಗಡ್ಡೆ",
        "season": "Rabi (Oct–Feb) in Karnataka",
        "water_need": "Regular; avoid waterlogging",
        "soil": "Sandy loam rich in organic matter",
        "diseases": ["Early Blight", "Late Blight", "Healthy"],
    },
    {
        "id": "rice",
        "name": "Rice",
        "name_kn": "ಭತ್ತ",
        "season": "Kharif (Jun–Nov)",
        "water_need": "High; standing water in vegetative phase",
        "soil": "Clay loam with good water retention",
        "diseases": ["Brown Spot", "Leaf Blast", "Healthy"],
    },
    {
        "id": "maize",
        "name": "Maize",
        "name_kn": "ಮೆಕ್ಕೆಜೋಳ",
        "season": "Kharif and rabi hybrids",
        "water_need": "Moderate during tasseling",
        "soil": "Deep fertile soils",
        "diseases": ["Gray Leaf Spot", "Common Rust", "Healthy"],
    },
    {
        "id": "cotton",
        "name": "Cotton",
        "name_kn": "ಹತ್ತಿ",
        "season": "Kharif (Apr–Sep)",
        "water_need": "Moderate; sensitive at flowering",
        "soil": "Black cotton soils / deep alluvial",
        "diseases": ["Bacterial Blight", "Leaf Curl", "Healthy"],
    },
]

CROP_IDS = {c["id"] for c in CROPS}

RECOMMENDATIONS = {
    "Healthy": "Crop appears healthy. Continue regular scouting and balanced nutrition.",
    "Early Blight": "Remove infected leaves, improve airflow, apply copper-based fungicide.",
    "Late Blight": "Urgent: destroy heavily infected plants; apply systemic fungicide; avoid overhead irrigation.",
    "Leaf Mold": "Reduce humidity in greenhouse; fungicide spray; prune lower leaves.",
    "Brown Spot": "Use resistant varieties; seed treatment; foliar fungicides if severe.",
    "Leaf Blast": "Balanced nitrogen; tricyclazole or recommended blast fungicide.",
    "Gray Leaf Spot": "Crop rotation; tillage of residue; foliar fungicides at early lesions.",
    "Common Rust": "Plant resistant hybrids; fungicide if rust pustules spread.",
    "Bacterial Blight": "Use certified seed; avoid overhead irrigation; copper sprays where permitted.",
    "Leaf Curl": "Control whitefly vectors; remove infected plants early.",
}

DISEASE_KN = {
    "Healthy": "ಆರೋಗ್ಯಕರ",
    "Early Blight": "ಆರಂಭಿಕ ರೋಗ",
    "Late Blight": "ತಡವಾದ ರೋಗ",
    "Leaf Mold": "ಎಲೆ ಬೂಷ್ಟು",
    "Brown Spot": "ಕಂದು ಚುಕ್ಕೆ ರೋಗ",
    "Leaf Blast": "ಎಲೆ ಬೆಂಕಿ ರೋಗ",
    "Gray Leaf Spot": "ಬೂದು ಎಲೆ ಚುಕ್ಕೆ",
    "Common Rust": "ಸಾಮಾನ್ಯ ತುಕ್ಕು ರೋಗ",
    "Bacterial Blight": "ಬ್ಯಾಕ್ಟೀರಿಯಾ ರೋಗ",
    "Leaf Curl": "ಎಲೆ ಮುದುಡುವ ರೋಗ"
}

RECOMMENDATIONS_KN = {
    "Healthy": "ಬೆಳೆ ಆರೋಗ್ಯಕರವಾಗಿದೆ. ನಿಯಮಿತವಾಗಿ ಕೃಷಿ ಪದ್ಧತಿಗಳನ್ನು ಮುಂದುವರಿಸಿ.",
    "Early Blight": "ರೋಗಗ್ರಸ್ತ ಎಲೆಗಳನ್ನು ತೆಗೆದುಹಾಕಿ, ತಾಮ್ರ ಆಧಾರಿತ ಶಿಲೀಂಧ್ರನಾಶಕವನ್ನು ಬಳಸಿ.",
    "Late Blight": "ರೋಗಗ್ರಸ್ತ ಗಿಡಗಳನ್ನು ನಾಶಮಾಡಿ ಮತ್ತು ಶಿಲೀಂಧ್ರನಾಶಕವನ್ನು ಸಿಂಪಡಿಸಿ.",
    "Leaf Mold": "ಆರ್ದ್ರತೆಯನ್ನು ಕಡಿಮೆ ಮಾಡಿ ಮತ್ತು ಕೆಳಗಿನ ಎಲೆಗಳನ್ನು ಕತ್ತರಿಸಿ.",
    "Brown Spot": "ರೋಗ ನಿರೋಧಕ ತಳಿಗಳನ್ನು ಬಳಸಿ ಮತ್ತು ಅಗತ್ಯವಿದ್ದರೆ ಔಷಧ ಸಿಂಪಡಿಸಿ.",
    "Leaf Blast": "ಸಮತೋಲಿತ ರಸಗೊಬ್ಬರ ಬಳಸಿ, ಶಿಫಾರಸು ಮಾಡಿದ ಔಷಧ ಸಿಂಪಡಿಸಿ.",
    "Gray Leaf Spot": "ಬೆಳೆ ತಿರುಗುವಿಕೆ ಮಾಡಿ ಮತ್ತು ಆರಂಭಿಕ ಹಂತದಲ್ಲಿ ಔಷಧ ಬಳಸಿ.",
    "Common Rust": "ರೋಗ ನಿರೋಧಕ ತಳಿಗಳನ್ನು ಬೆಳೆಸಿ. ರೋಗ ಹರಡಿದರೆ ಔಷಧ ಸಿಂಪಡಿಸಿ.",
    "Bacterial Blight": "ಉತ್ತಮ ಬೀಜಗಳನ್ನು ಬಳಸಿ, ಮತ್ತು ತಾಮ್ರದ ಔಷಧ ಬಳಸಿ.",
    "Leaf Curl": "ಬಿಳಿ ನೊಣಗಳನ್ನು ನಿಯಂತ್ರಿಸಿ ಮತ್ತು ಸೋಂಕಿತ ಗಿಡಗಳನ್ನು ತೆಗೆಯಿರಿ.",
}
