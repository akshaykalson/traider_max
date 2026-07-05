from datetime import datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.config import Settings
from app.database_models import CompanyRecord, FilingRecord, SecSecurityRecord, WatchlistRecord
from app.models import StockProfile
from app.services.ingestion_job_service import IngestionJobService
from app.services.market_data_service import MarketDataService
from app.services.stock_service import StockService


class UnknownSecurityError(ValueError):
    pass


class WatchlistService:
    def __init__(self, session: Session, settings: Settings) -> None:
        self._session = session
        self._settings = settings
        self._stock_service = StockService()

    def list_profiles(self) -> list[StockProfile]:
        items = self._session.scalars(
            select(WatchlistRecord)
            .options(selectinload(WatchlistRecord.security))
            .order_by(WatchlistRecord.added_at, WatchlistRecord.id)
        ).all()
        companies = self._companies_by_cik([item.security.cik for item in items])
        market_service = MarketDataService(self._session, self._settings)
        return [
            self._stock_service.build_profile(
                item.security,
                item,
                companies.get(item.security.cik),
                market_service.get_summary(item.security),
            )
            for item in items
        ]

    def get_profile(self, symbol: str) -> StockProfile | None:
        normalized = symbol.upper()
        item = self._session.scalar(
            select(WatchlistRecord)
            .join(WatchlistRecord.security)
            .where(SecSecurityRecord.symbol == normalized)
            .options(selectinload(WatchlistRecord.security))
        )
        if item is None:
            return None
        company = self._session.scalar(
            select(CompanyRecord).where(CompanyRecord.cik == item.security.cik)
        )
        market = MarketDataService(self._session, self._settings).get_summary(item.security)
        return self._stock_service.build_profile(item.security, item, company, market)

    def add(self, symbol: str, force_refresh: bool = False) -> StockProfile:
        normalized = symbol.strip().upper()
        security = self._session.scalar(
            select(SecSecurityRecord).where(
                SecSecurityRecord.symbol == normalized,
                SecSecurityRecord.active.is_(True),
            )
        )
        if security is None:
            raise UnknownSecurityError(f"Ticker {normalized} was not found in the SEC catalogue")

        item = self._session.scalar(
            select(WatchlistRecord).where(WatchlistRecord.security_id == security.id)
        )
        if item is None:
            item = WatchlistRecord(
                security_id=security.id,
                added_at=datetime.now(timezone.utc),
                ingestion_status="pending",
                filing_count=0,
            )
            self._session.add(item)
            self._session.commit()
            self._session.refresh(item)

        cached_count = self._cached_filing_count(security.cik)
        item.ingestion_status = "importing"
        item.ingestion_stage = "queued"
        item.filing_count = cached_count
        item.ingestion_error = None
        self._session.commit()
        IngestionJobService(self._session).enqueue(security.id)

        profile = self.get_profile(normalized)
        if profile is None:
            raise RuntimeError(f"Watch list item for {normalized} disappeared after synchronization")
        return profile

    def remove(self, symbol: str) -> bool:
        normalized = symbol.upper()
        item = self._session.scalar(
            select(WatchlistRecord)
            .join(WatchlistRecord.security)
            .where(SecSecurityRecord.symbol == normalized)
        )
        if item is None:
            return False
        self._session.delete(item)
        self._session.commit()
        return True

    def _cached_filing_count(self, cik: str) -> int:
        return int(
            self._session.scalar(
                select(func.count(FilingRecord.id))
                .join(CompanyRecord, FilingRecord.company_id == CompanyRecord.id)
                .where(CompanyRecord.cik == cik, FilingRecord.form == "10-K")
            )
            or 0
        )

    def _companies_by_cik(self, ciks: list[str]) -> dict[str, CompanyRecord]:
        if not ciks:
            return {}
        return {
            company.cik: company
            for company in self._session.scalars(
                select(CompanyRecord).where(CompanyRecord.cik.in_(set(ciks)))
            ).all()
        }
