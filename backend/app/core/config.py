"""
Application Configuration
"""
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings"""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    # Application
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    SECRET_KEY: str = "change-me-in-production"
    API_VERSION: str = "v1"

    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    WORKERS: int = 4

    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:5173"]

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://postgres:password@localhost:5432/llmcost"
    DATABASE_POOL_SIZE: int = 20
    DATABASE_MAX_OVERFLOW: int = 10

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"
    REDIS_MAX_CONNECTIONS: int = 50

    # LLM Provider API Keys (encrypted in production via AWS Secrets Manager)
    OPENAI_API_KEY: str = ""
    ANTHROPIC_API_KEY: str = ""

    # Caching
    CACHE_TTL_SECONDS: int = 86400  # 24 hours
    CACHE_ENABLED: bool = True
    SEMANTIC_CACHE_THRESHOLD: float = 0.95  # Cosine similarity threshold

    # Rate Limiting
    RATE_LIMIT_PER_MINUTE: int = 1000
    RATE_LIMIT_BURST: int = 100

    # Monitoring
    ENABLE_METRICS: bool = True
    SENTRY_DSN: str = ""

    # Feature Flags
    ENABLE_INTELLIGENT_ROUTING: bool = False
    ENABLE_SEMANTIC_CACHING: bool = False
    ENABLE_PII_DETECTION: bool = False

    # AWS (for production)
    AWS_REGION: str = "us-east-1"
    AWS_ACCESS_KEY_ID: str = ""
    AWS_SECRET_ACCESS_KEY: str = ""

    # Alerts
    SLACK_WEBHOOK_URL: str = ""
    SENDGRID_API_KEY: str = ""
    ALERT_EMAIL: str = ""


# Global settings instance
settings = Settings()
