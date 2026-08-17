from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Puzzle API"
    database_url: str = "sqlite:///./puzzle.db"
    llm_provider: str = "mock"
    openai_api_key: str = ""
    openai_model: str = "gpt-4.1-mini"
    deepseek_api_key: str = ""
    deepseek_model: str = "deepseek-chat"
    qwen_api_key: str = ""
    qwen_model: str = "qwen-plus"
    code_runner: str = "docker"
    code_timeout_seconds: int = 3
    allowed_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def origins(self) -> list[str]:
        return [item.strip() for item in self.allowed_origins.split(",") if item.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()

