import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    PROJECT_NAME: str = "ReviewShield AI - ML Intelligence Service"
    VERSION: str = "1.0.0"
    ENVIRONMENT: str = "development"
    PORT: int = 8000
    HOST: str = "127.0.0.1"
    API_KEY: str = "reviewshield_internal_ml_service_token_2026"
    
    # Model Artifact Configuration
    MODEL_DIR: str = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "models")
    DEFAULT_FAKE_REVIEW_MODEL_VERSION: str = "fake-review-tfidf-lr-v1"
    DEFAULT_SENTIMENT_MODEL_VERSION: str = "vader-lexicon-v1"
    DEFAULT_FAKE_THRESHOLD: float = 0.70
    CONFIDENCE_MARGIN: float = 0.15

    class Config:
        env_file = ".env"
        extra = "allow"


settings = Settings()
