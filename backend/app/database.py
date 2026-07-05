from collections.abc import Generator
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.config import get_settings


class Base(DeclarativeBase):
    pass


settings = get_settings()

if settings.database_url.startswith("sqlite") and ":memory:" not in settings.database_url:
    database_path = settings.database_url.rsplit("///", 1)[-1]
    Path(database_path).parent.mkdir(parents=True, exist_ok=True)

engine_kwargs: dict[str, object] = {"pool_pre_ping": True}
if settings.database_url.startswith("sqlite"):
    engine_kwargs["connect_args"] = {"check_same_thread": False}
    if ":memory:" in settings.database_url:
        engine_kwargs["poolclass"] = StaticPool

engine = create_engine(settings.database_url, **engine_kwargs)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


def init_database() -> None:
    from app import database_models  # noqa: F401

    if engine.dialect.name == "postgresql":
        with engine.begin() as connection:
            connection.exec_driver_sql("CREATE EXTENSION IF NOT EXISTS vector")
    Base.metadata.create_all(bind=engine)
    if engine.dialect.name == "postgresql":
        with engine.begin() as connection:
            connection.exec_driver_sql(
                "ALTER TABLE filings ADD COLUMN IF NOT EXISTS fiscal_period VARCHAR(8)"
            )
            connection.exec_driver_sql(
                "ALTER TABLE filings ADD COLUMN IF NOT EXISTS period_start DATE"
            )
            connection.exec_driver_sql(
                "ALTER TABLE watchlist_items ADD COLUMN IF NOT EXISTS ingestion_stage VARCHAR(40) DEFAULT 'ready'"
            )
            connection.exec_driver_sql(
                "CREATE INDEX IF NOT EXISTS ix_filings_fiscal_period ON filings (fiscal_period)"
            )
            connection.exec_driver_sql(
                "CREATE INDEX IF NOT EXISTS ix_filing_chunks_embedding_hnsw "
                "ON filing_chunks USING hnsw (embedding vector_cosine_ops)"
            )
            connection.exec_driver_sql(
                "CREATE INDEX IF NOT EXISTS ix_filing_chunks_text_search "
                "ON filing_chunks USING gin (to_tsvector('english', content))"
            )


def get_database_session() -> Generator[Session, None, None]:
    with SessionLocal() as session:
        yield session
