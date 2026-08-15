import os

class Settings:
    APP_NAME: str = "CampusPilot API"
    VERSION: str = "1.0.0"
    AI_API_KEY: str = os.getenv("AI_API_KEY", "")
    AI_MODEL: str = os.getenv("AI_MODEL", "gemini-1.5-flash")
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./campuspilot.db")

settings = Settings()
