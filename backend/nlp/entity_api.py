from fastapi import FastAPI
from pydantic import BaseModel
import spacy
import re

app = FastAPI()
nlp = spacy.load("en_core_web_md") # using this model for better entity recognition

class TextIn(BaseModel):
    text: str

def clean_text(text):
    if not isinstance(text, str):
        text = str(text)
    text = text.encode("utf-8", "ignore").decode("utf-8", "ignore")
    text = re.sub(r'[^\x00-\x7F]+', ' ', text)
    return text.strip()

@app.post("/entities")
def get_entities(data: TextIn):
    clean = clean_text(data.text)
    if not clean or len(clean) < 3:
        return {"entities": []}
    doc = nlp(clean)
    entities = []
    for ent in doc.ents:
        if ent.label_ in ["GPE", "ORG", "LOC", "FAC"]:
            entities.append({
                "name": ent.text,
                "type": ent.label_,
                "score": 0.95
            })
    return {"entities": entities}
