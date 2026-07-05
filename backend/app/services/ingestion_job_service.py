import uuid
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database_models import IngestionJobRecord


ACTIVE_JOB_STATUSES = ("queued", "running")


class IngestionJobService:
    def __init__(self, session: Session) -> None:
        self._session = session

    def enqueue(self, security_id: int) -> IngestionJobRecord:
        existing = self._session.scalar(
            select(IngestionJobRecord)
            .where(
                IngestionJobRecord.security_id == security_id,
                IngestionJobRecord.status.in_(ACTIVE_JOB_STATUSES),
            )
            .order_by(IngestionJobRecord.created_at.desc())
            .limit(1)
        )
        if existing is not None:
            return existing
        job = IngestionJobRecord(
            id=str(uuid.uuid4()),
            security_id=security_id,
            status="queued",
            stage="queued",
            attempts=0,
            error=None,
            created_at=datetime.now(timezone.utc),
            started_at=None,
            completed_at=None,
        )
        self._session.add(job)
        self._session.commit()
        return job

    def claim_next(self) -> IngestionJobRecord | None:
        statement = (
            select(IngestionJobRecord)
            .where(IngestionJobRecord.status == "queued")
            .order_by(IngestionJobRecord.created_at)
            .limit(1)
        )
        if self._session.bind is not None and self._session.bind.dialect.name == "postgresql":
            statement = statement.with_for_update(skip_locked=True)
        job = self._session.scalar(statement)
        if job is None:
            return None
        job.status = "running"
        job.stage = "starting"
        job.attempts += 1
        job.started_at = datetime.now(timezone.utc)
        self._session.commit()
        return job
