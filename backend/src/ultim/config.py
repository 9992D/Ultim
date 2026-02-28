from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql+asyncpg://ultim:ultim_dev@localhost:5432/ultim"
    redis_url: str = "redis://localhost:6379"
    aisstream_api_key: str = ""
    cors_origins: str = "http://localhost:5173"
    ais_bbox: str = "[[40.5,27.0],[47.0,42.0]]"  # Black Sea

    model_config = {
        "env_file": (".env", "../infra/.env"),
        "env_file_encoding": "utf-8",
        "extra": "ignore",
    }


settings = Settings()
