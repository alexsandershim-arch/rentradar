from pathlib import Path
import json, re
from typing import Optional, Literal
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE = Path(__file__).resolve().parent
DATA = json.loads((BASE / "data" / "listings.json").read_text(encoding="utf-8"))

app = FastAPI(title="RentRadar API", version="0.1.0")
app.add_middleware(
    CORSMiddleware, allow_origins=["*"], allow_credentials=True,
    allow_methods=["*"], allow_headers=["*"]
)

class SearchRequest(BaseModel):
    query: str = ""
    rental_type: Literal["long_term", "daily"] = "long_term"
    city: Optional[str] = None
    max_price: Optional[int] = Field(default=None, ge=0)
    rooms: Optional[int] = Field(default=None, ge=0)
    pets_allowed: Optional[bool] = None

def parse_query(query: str) -> dict:
    q = query.lower()
    result = {}
    aliases = {"москва":"Москва", "москве":"Москва", "санкт-петербург":"Санкт-Петербург",
               "санкт-петербурге":"Санкт-Петербург", "казань":"Казань", "казани":"Казань"}
    for alias, canonical in aliases.items():
        if alias in q:
            result["city"] = canonical
            break
    m = re.search(r"(?:до|не дороже|максимум)\s*([\d\s]+)", q)
    if m:
        digits = re.sub(r"\D", "", m.group(1))
        if digits: result["max_price"] = int(digits)
    if "студ" in q: result["rooms"] = 0
    elif "однокомнат" in q or "1-ком" in q: result["rooms"] = 1
    elif "двухкомнат" in q or "2-ком" in q: result["rooms"] = 2
    if "кош" in q or "с животн" in q or "с собак" in q: result["pets_allowed"] = True
    if "посуточ" in q or "ноч" in q: result["rental_type"] = "daily"
    return result

def score(item: dict, req: SearchRequest) -> int:
    value = 55
    if req.city and item["city"].lower() == req.city.lower(): value += 15
    if req.max_price:
        value += 20 if item["price"] <= req.max_price else -min(20, int((item["price"]-req.max_price)/req.max_price*30))
    if req.rooms is not None and item["rooms"] == req.rooms: value += 8
    if req.pets_allowed is True and item["pets_allowed"]: value += 7
    return max(0, min(100, value))

@app.get("/health")
def health():
    return {"status":"ok","service":"rentradar-api","demo_data":True}

@app.get("/api/listings")
def listings():
    return {"items":DATA,"demo_data":True}

@app.post("/api/search")
def search(payload: SearchRequest):
    parsed = parse_query(payload.query)
    data = payload.model_dump()
    for key, value in parsed.items():
        if data.get(key) is None or (key == "rental_type" and data[key] == "long_term"):
            data[key] = value
    req = SearchRequest(**data)
    results = []
    for item in DATA:
        if item["rental_type"] != req.rental_type: continue
        if req.city and item["city"].lower() != req.city.lower(): continue
        if req.max_price and item["price"] > req.max_price: continue
        if req.rooms is not None and item["rooms"] != req.rooms: continue
        if req.pets_allowed is True and not item["pets_allowed"]: continue
        results.append({**item,"rent_score":score(item,req)})
    results.sort(key=lambda x:(x["rent_score"],-x["price"]),reverse=True)
    return {"items":results,"count":len(results),"parsed_query":{
        "rental_type":req.rental_type,"city":req.city,"max_price":req.max_price,
        "rooms":req.rooms,"pets_allowed":req.pets_allowed},
        "demo_data":True,"notice":"Демонстрационные данные, не актуальные предложения рынка."}
