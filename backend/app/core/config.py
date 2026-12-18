import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql+psycopg2://startrend:startrend@postgres:5432/startrend_license")
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://redis:6379/0")
    JWT_SECRET: str = os.getenv("JWT_SECRET", "dev_secret_change_me")
    JWT_ALG: str = "HS256"
    JWT_EXP_MINUTES: int = 60 * 24 * 7
    ADMIN_EMAIL: str = os.getenv("ADMIN_EMAIL", "admin@startrend.com")
    ADMIN_PASSWORD: str = os.getenv("ADMIN_PASSWORD", "ChangeThisAdminPass2025!")
    SMTP_HOST: str = os.getenv("SMTP_HOST", "")
    SMTP_PORT: int = int(os.getenv("SMTP_PORT", "587") or "587")
    SMTP_USER: str = os.getenv("SMTP_USER", "")
    SMTP_PASSWORD: str = os.getenv("SMTP_PASSWORD", "")
    SMTP_FROM: str = os.getenv("SMTP_FROM", "STARTREND Licensing <support@startrend.com>")
    UPLOAD_DIR: str = os.getenv("UPLOAD_DIR", "/app/uploads")
    LICENSE_API_BASE: str = os.getenv("LICENSE_API_BASE", "https://license.startrend.com")

settings = Settings()
