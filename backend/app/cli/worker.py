import argparse
import time
from datetime import datetime, timedelta, timezone

from sqlalchemy import func, select

from app.config import get_settings
from app.database import SessionLocal, init_database
from app.database_models import IngestionJobRecord, SecSecurityRecord, WatchlistRecord
from app.services.analysis_service import AnalysisService
from app.services.filing_chunk_service import FilingChunkService
from app.services.ingestion_job_service import IngestionJobService
from app.services.market_data_service import MarketDataService, MarketDataUnavailableError
from app.services.news_service import NewsService
from app.services.sec_ingestion import SecIngestionService


def main() -> None:
    parser = argparse.ArgumentParser(description="Process queued company-ingestion jobs.")
    parser.add_argument("--once", action="store_true")
    args = parser.parse_args()
    settings = get_settings()
    init_database()
    while True:
        with SessionLocal() as session:
            job = IngestionJobService(session).claim_next()
            job_id = job.id if job is not None else None
        if job_id is None:
            _enqueue_stale_jobs(settings.refresh_interval_minutes)
            if args.once:
                return
            time.sleep(settings.worker_poll_seconds)
            continue
        _process(job_id)
        if args.once:
            return


def _process(job_id: str) -> None:
    settings = get_settings()
    with SessionLocal() as session:
        job = session.get(IngestionJobRecord, job_id)
        if job is None:
            return
        security = session.get(SecSecurityRecord, job.security_id)
        item = session.query(WatchlistRecord).filter_by(security_id=job.security_id).one_or_none()
        if security is None or item is None:
            _finish_failed(session, job, item, "Watch List item no longer exists")
            return
        warnings: list[str] = []
        try:
            _stage(session, job, item, "sec_filings")
            filing_count = SecIngestionService(session, settings).sync_security(
                security.symbol, security.cik
            )

            _stage(session, job, item, "market_data")
            try:
                MarketDataService(session, settings).sync_symbol(security.symbol)
            except MarketDataUnavailableError as error:
                session.rollback()
                warnings.append(str(error))

            _stage(session, job, item, "filing_parser_and_embeddings")
            FilingChunkService(session, settings).sync_symbol(security.symbol)

            _stage(session, job, item, "company_news")
            try:
                NewsService(session, settings).sync_symbol(security.symbol)
            except Exception as error:
                session.rollback()
                warnings.append(f"News synchronization failed: {error}")

            _stage(session, job, item, "analysis")
            AnalysisService(session, settings).get_analysis(security.symbol, force=True)

            job = session.get(IngestionJobRecord, job_id)
            item = session.get(WatchlistRecord, item.id)
            job.status = "completed"
            job.stage = "completed"
            job.error = " | ".join(warnings) or None
            job.completed_at = datetime.now(timezone.utc)
            item.ingestion_status = "ready"
            item.ingestion_stage = "completed"
            item.filing_count = filing_count
            item.ingestion_error = " | ".join(warnings) or None
            session.commit()
        except Exception as error:
            session.rollback()
            job = session.get(IngestionJobRecord, job_id)
            item = session.query(WatchlistRecord).filter_by(security_id=security.id).one_or_none()
            _finish_failed(session, job, item, str(error))


def _enqueue_stale_jobs(refresh_interval_minutes: int) -> None:
    cutoff = datetime.now(timezone.utc) - timedelta(minutes=refresh_interval_minutes)
    with SessionLocal() as session:
        items = session.query(WatchlistRecord).all()
        for item in items:
            last_completed = session.scalar(
                select(func.max(IngestionJobRecord.completed_at)).where(
                    IngestionJobRecord.security_id == item.security_id,
                    IngestionJobRecord.status == "completed",
                )
            )
            if last_completed is None or last_completed < cutoff:
                item.ingestion_status = "importing"
                item.ingestion_stage = "queued"
                IngestionJobService(session).enqueue(item.security_id)


def _stage(session, job: IngestionJobRecord, item: WatchlistRecord, stage: str) -> None:
    job.stage = stage
    item.ingestion_status = "importing"
    item.ingestion_stage = stage
    session.commit()


def _finish_failed(
    session,
    job: IngestionJobRecord,
    item: WatchlistRecord | None,
    error: str,
) -> None:
    job.status = "failed"
    job.stage = "failed"
    job.error = error
    job.completed_at = datetime.now(timezone.utc)
    if item is not None:
        item.ingestion_status = "failed"
        item.ingestion_stage = "failed"
        item.ingestion_error = error
    session.commit()


if __name__ == "__main__":
    main()
