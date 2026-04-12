from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite+aiosqlite:///./test_mode.db"
    SECRET_ADMIN_TOKEN: str = "dvor_parking_super_secret_2026"
    DEBUG: bool = True

    class Config:
        env_file = ".env"

settings = Settings()
