import os
import tempfile

import pytest
from sqlalchemy import delete


os.environ["DATABASE_URL"] = "sqlite+pysqlite:///:memory:"
os.environ["SEC_DATA_DIR"] = tempfile.mkdtemp(prefix="traider-sec-tests-")


@pytest.fixture(autouse=True)
def seed_default_watchlist():
    from app.database import SessionLocal, init_database
    from app.database_models import (
        CompanyRecord,
        CompanyNewsRecord,
        FilingParseRecord,
        IngestionJobRecord,
        AnalysisRunRecord,
        DerivedMetricRecord,
        FilingRecord,
        FilingChunkRecord,
        FinancialFactRecord,
        MarketBarRecord,
        MarketSnapshotRecord,
        SecSecurityRecord,
        WatchlistRecord,
    )

    init_database()
    with SessionLocal() as session:
        for model in (
            AnalysisRunRecord,
            IngestionJobRecord,
            CompanyNewsRecord,
            FilingChunkRecord,
            FilingParseRecord,
            DerivedMetricRecord,
            MarketSnapshotRecord,
            MarketBarRecord,
            FinancialFactRecord,
            FilingRecord,
            WatchlistRecord,
            SecSecurityRecord,
            CompanyRecord,
        ):
            session.execute(delete(model))

        from datetime import datetime, timezone

        for symbol, cik, name in (
            ("AAPL", "0000320193", "Apple Inc."),
            ("MSFT", "0000789019", "Microsoft Corp."),
            ("TSLA", "0001318605", "Tesla, Inc."),
        ):
            security = SecSecurityRecord(
                cik=cik,
                symbol=symbol,
                legal_name=name,
                exchange="Nasdaq",
                active=True,
                updated_at=datetime.now(timezone.utc),
            )
            session.add(security)
            session.flush()
            session.add(
                WatchlistRecord(
                    security_id=security.id,
                    added_at=datetime.now(timezone.utc),
                    ingestion_status="ready",
                    ingestion_stage="completed",
                    filing_count=5,
                )
            )
        session.commit()
    yield
