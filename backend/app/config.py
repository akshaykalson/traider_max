import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path


@dataclass(frozen=True)
class Settings:
    database_url: str
    sec_user_agent: str
    sec_data_dir: Path
    sec_filing_years: int
    sec_quarterly_periods: int
    sec_event_filings: int
    twelve_data_api_key: str
    twelve_data_base_url: str
    market_history_days: int
    ollama_base_url: str
    ollama_model: str
    embedding_model: str
    rag_top_k: int
    news_max_records: int
    worker_poll_seconds: float
    refresh_interval_minutes: int


@lru_cache
def get_settings() -> Settings:
    return Settings(
        database_url=os.getenv("DATABASE_URL", "sqlite+pysqlite:///./data/traider.db"),
        sec_user_agent=os.getenv(
            "SEC_USER_AGENT",
            "trAIder-capstone/0.1 contact=local-development@example.invalid",
        ),
        sec_data_dir=Path(os.getenv("SEC_DATA_DIR", "./data/sec")).resolve(),
        sec_filing_years=int(os.getenv("SEC_FILING_YEARS", "5")),
        sec_quarterly_periods=int(os.getenv("SEC_QUARTERLY_PERIODS", "8")),
        sec_event_filings=int(os.getenv("SEC_EVENT_FILINGS", "12")),
        twelve_data_api_key=os.getenv("TWELVE_DATA_API_KEY", "demo").strip(),
        twelve_data_base_url=os.getenv("TWELVE_DATA_BASE_URL", "https://api.twelvedata.com").rstrip("/"),
        market_history_days=int(os.getenv("MARKET_HISTORY_DAYS", "400")),
        ollama_base_url=os.getenv("OLLAMA_BASE_URL", "http://127.0.0.1:11434").rstrip("/"),
        ollama_model=os.getenv("OLLAMA_MODEL", "qwen3.5:4b"),
        embedding_model=os.getenv("EMBEDDING_MODEL", "embeddinggemma"),
        rag_top_k=int(os.getenv("RAG_TOP_K", "6")),
        news_max_records=int(os.getenv("NEWS_MAX_RECORDS", "12")),
        worker_poll_seconds=float(os.getenv("WORKER_POLL_SECONDS", "3")),
        refresh_interval_minutes=int(os.getenv("REFRESH_INTERVAL_MINUTES", "1440")),
    )
