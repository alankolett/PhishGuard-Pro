from pydantic import BaseSettings
from typing import Optional
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseSettings):
    DATABASE_URL: str
    GEMINI_API_KEY: str
    
    VIRUSTOTAL_API_KEY: Optional[str] = None
    SAFE_BROWSING_API_KEY: Optional[str] = None
    IPINFO_API_KEY: Optional[str] = None
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"

settings = Settings()
