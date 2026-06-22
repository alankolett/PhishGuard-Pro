from fastapi import APIRouter
import requests
import time
from typing import List

router = APIRouter()

# Simple in-memory cache
cache = {
    "data": [],
    "last_updated": 0
}
CACHE_TTL = 30 * 60 # 30 minutes

@router.get("/phishing", response_model=List[str])
async def get_phishing_feed():
    current_time = time.time()
    
    if current_time - cache["last_updated"] < CACHE_TTL and cache["data"]:
        return cache["data"]
        
    try:
        response = requests.get("https://openphish.com/feed.txt")
        if response.status_code == 200:
            urls = response.text.strip().split("\n")
            top_urls = urls[:20]
            cache["data"] = top_urls
            cache["last_updated"] = current_time
            return top_urls
        return []
    except Exception as e:
        return cache["data"]
