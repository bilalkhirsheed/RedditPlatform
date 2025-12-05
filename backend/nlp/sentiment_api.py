from fastapi import FastAPI
from pydantic import BaseModel
from transformers import pipeline

app = FastAPI()
sentiment_pipeline = pipeline("sentiment-analysis", model="distilbert/distilbert-base-uncased-finetuned-sst-2-english")

class TextIn(BaseModel):
    text: str

@app.post("/sentiment")
def get_sentiment(data: TextIn):
    text = data.text
    if not isinstance(text, str):
        text = str(text)
    if not text:
        return {"sentiment": "neutral", "confidence": 0.0}
    try:
        result = sentiment_pipeline(text[:512])[0]
        label = result["label"].lower()
        confidence = result["score"]
        return {"sentiment": label, "confidence": confidence}
    except Exception as e:
        return {"sentiment": "neutral", "confidence": 0.0, "error": str(e)}
