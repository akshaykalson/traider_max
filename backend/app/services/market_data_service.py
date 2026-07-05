from dataclasses import dataclass
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation

import httpx
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.analytics.technicals import FORMULA_VERSION, calculate_technical_metrics
from app.config import Settings
from app.database_models import (
    CompanyRecord,
    DerivedMetricRecord,
    FilingRecord,
    FinancialFactRecord,
    MarketBarRecord,
    MarketSnapshotRecord,
    SecSecurityRecord,
)


class MarketDataUnavailableError(RuntimeError):
    pass


@dataclass(frozen=True)
class ProviderBar:
    timestamp: datetime
    open: Decimal
    high: Decimal
    low: Decimal
    close: Decimal
    volume: int | None


@dataclass(frozen=True)
class MarketSummary:
    price: float
    change: float
    change_percent: float
    market_cap: str
    pe_ratio: str
    volume: str
    high_52_week: str
    low_52_week: str
    timestamp: datetime
    provider: str


class TwelveDataProvider:
    name = "twelve-data"

    def __init__(self, settings: Settings) -> None:
        self._settings = settings

    def daily_bars(self, symbol: str) -> list[ProviderBar]:
        if not self._settings.twelve_data_api_key:
            raise MarketDataUnavailableError("TWELVE_DATA_API_KEY is not configured")
        response = httpx.get(
            f"{self._settings.twelve_data_base_url}/time_series",
            params={
                "symbol": symbol,
                "interval": "1day",
                "outputsize": self._settings.market_history_days,
                "adjust": "all",
                "apikey": self._settings.twelve_data_api_key,
            },
            timeout=30,
        )
        payload = response.json()
        if response.is_error or payload.get("status") == "error":
            raise MarketDataUnavailableError(payload.get("message", f"Twelve Data returned HTTP {response.status_code}"))

        bars: list[ProviderBar] = []
        for value in payload.get("values", []):
            try:
                timestamp = datetime.fromisoformat(value["datetime"]).replace(tzinfo=timezone.utc)
                bars.append(
                    ProviderBar(
                        timestamp=timestamp,
                        open=Decimal(value["open"]),
                        high=Decimal(value["high"]),
                        low=Decimal(value["low"]),
                        close=Decimal(value["close"]),
                        volume=int(value["volume"]) if value.get("volume") else None,
                    )
                )
            except (KeyError, InvalidOperation, ValueError):
                continue
        if not bars:
            raise MarketDataUnavailableError(f"No daily bars were returned for {symbol}")
        return sorted(bars, key=lambda item: item.timestamp)


class MarketDataService:
    def __init__(self, session: Session, settings: Settings) -> None:
        self._session = session
        self._provider = TwelveDataProvider(settings)

    def sync_symbol(self, symbol: str) -> int:
        security = self._session.scalar(
            select(SecSecurityRecord).where(SecSecurityRecord.symbol == symbol.upper())
        )
        if security is None:
            raise MarketDataUnavailableError(f"Unknown security {symbol.upper()}")
        bars = self._provider.daily_bars(security.symbol)
        retrieved_at = datetime.now(timezone.utc)
        existing = {
            bar.timestamp: bar
            for bar in self._session.scalars(
                select(MarketBarRecord).where(
                    MarketBarRecord.security_id == security.id,
                    MarketBarRecord.provider == self._provider.name,
                    MarketBarRecord.interval == "1day",
                )
            ).all()
        }
        for incoming in bars:
            record = existing.get(incoming.timestamp)
            if record is None:
                record = MarketBarRecord(
                    security_id=security.id,
                    provider=self._provider.name,
                    interval="1day",
                    timestamp=incoming.timestamp,
                    open=incoming.open,
                    high=incoming.high,
                    low=incoming.low,
                    close=incoming.close,
                    volume=incoming.volume,
                    retrieved_at=retrieved_at,
                )
                self._session.add(record)
            else:
                record.open = incoming.open
                record.high = incoming.high
                record.low = incoming.low
                record.close = incoming.close
                record.volume = incoming.volume
                record.retrieved_at = retrieved_at

        latest = bars[-1]
        previous_close = bars[-2].close if len(bars) > 1 else None
        change = latest.close - previous_close if previous_close is not None else None
        change_percent = change / previous_close if change is not None and previous_close else None
        snapshot = self._session.scalar(
            select(MarketSnapshotRecord).where(MarketSnapshotRecord.security_id == security.id)
        )
        if snapshot is None:
            snapshot = MarketSnapshotRecord(
                security_id=security.id,
                provider=self._provider.name,
                currency="USD",
                price=latest.close,
                market_timestamp=latest.timestamp,
                retrieved_at=retrieved_at,
            )
            self._session.add(snapshot)
        snapshot.price = latest.close
        snapshot.previous_close = previous_close
        snapshot.change = change
        snapshot.change_percent = change_percent
        snapshot.volume = latest.volume
        snapshot.market_timestamp = latest.timestamp
        snapshot.retrieved_at = retrieved_at
        self._session.flush()
        self._store_technical_metrics(security, bars, retrieved_at)
        self._session.commit()
        return len(bars)

    def get_summary(self, security: SecSecurityRecord) -> MarketSummary | None:
        snapshot = self._session.scalar(
            select(MarketSnapshotRecord).where(MarketSnapshotRecord.security_id == security.id)
        )
        if snapshot is None:
            return None
        bars = self._session.scalars(
            select(MarketBarRecord)
            .where(MarketBarRecord.security_id == security.id, MarketBarRecord.interval == "1day")
            .order_by(MarketBarRecord.timestamp.desc())
            .limit(252)
        ).all()
        high = max((Decimal(bar.high) for bar in bars), default=Decimal(snapshot.price))
        low = min((Decimal(bar.low) for bar in bars), default=Decimal(snapshot.price))
        market_cap, pe_ratio = self._valuation_fields(security.cik, Decimal(snapshot.price))
        return MarketSummary(
            price=float(snapshot.price),
            change=float(snapshot.change or 0),
            change_percent=float((snapshot.change_percent or 0) * 100),
            market_cap=market_cap,
            pe_ratio=pe_ratio,
            volume=_format_integer(snapshot.volume),
            high_52_week=f"${high:,.2f}",
            low_52_week=f"${low:,.2f}",
            timestamp=snapshot.market_timestamp,
            provider=snapshot.provider,
        )

    def _store_technical_metrics(
        self,
        security: SecSecurityRecord,
        bars: list[ProviderBar],
        calculated_at: datetime,
    ) -> None:
        as_of = bars[-1].timestamp.date()
        self._session.execute(
            delete(DerivedMetricRecord).where(
                DerivedMetricRecord.security_id == security.id,
                DerivedMetricRecord.as_of == as_of,
                DerivedMetricRecord.formula_version == FORMULA_VERSION,
            )
        )
        for metric in calculate_technical_metrics([float(bar.close) for bar in bars]):
            self._session.add(
                DerivedMetricRecord(
                    security_id=security.id,
                    metric_code=metric.code,
                    category=metric.category,
                    as_of=as_of,
                    value=Decimal(str(metric.value)) if metric.value is not None else None,
                    formatted_value=metric.formatted_value,
                    status=metric.status,
                    formula=metric.formula,
                    formula_version=FORMULA_VERSION,
                    inputs={"provider": self._provider.name, "bar_count": len(bars)},
                    calculated_at=calculated_at,
                )
            )

    def _valuation_fields(self, cik: str, price: Decimal) -> tuple[str, str]:
        company = self._session.scalar(select(CompanyRecord).where(CompanyRecord.cik == cik))
        if company is None:
            return "Financial data required", "Financial data required"
        latest_filing = self._session.scalar(
            select(FilingRecord)
            .where(FilingRecord.company_id == company.id)
            .order_by(FilingRecord.period_end.desc())
            .limit(1)
        )
        if latest_filing is None:
            return "Financial data required", "Financial data required"
        facts = {
            fact.canonical_concept: Decimal(fact.value)
            for fact in self._session.scalars(
                select(FinancialFactRecord).where(FinancialFactRecord.filing_id == latest_filing.id)
            ).all()
        }
        shares = facts.get("diluted_shares")
        eps = facts.get("diluted_eps")
        market_cap = price * shares if shares else None
        pe = price / eps if eps and eps > 0 else None
        return _format_compact_currency(market_cap), f"{pe:.2f}" if pe is not None else "N/A"


def _format_integer(value: int | None) -> str:
    return f"{value:,}" if value is not None else "N/A"


def _format_compact_currency(value: Decimal | None) -> str:
    if value is None:
        return "N/A"
    absolute = abs(value)
    if absolute >= Decimal("1000000000000"):
        return f"${value / Decimal('1000000000000'):.2f}T"
    if absolute >= Decimal("1000000000"):
        return f"${value / Decimal('1000000000'):.1f}B"
    if absolute >= Decimal("1000000"):
        return f"${value / Decimal('1000000'):.1f}M"
    return f"${value:,.0f}"
