from datetime import datetime, timezone

from sqlalchemy import case, func, or_, select, update
from sqlalchemy.orm import Session

from app.config import Settings
from app.database_models import SecSecurityRecord, WatchlistRecord
from app.models import SecuritySearchResult
from app.services.sec_client import SecEdgarClient


class TickerCatalogService:
    def __init__(self, session: Session, settings: Settings) -> None:
        self._session = session
        self._settings = settings

    def sync(self) -> int:
        with SecEdgarClient(self._settings.sec_user_agent) as client:
            payload = client.get_ticker_exchange_catalog()

        fields = payload.get("fields", [])
        field_index = {field: index for index, field in enumerate(fields)}
        required = {"cik", "name", "ticker", "exchange"}
        if not required.issubset(field_index):
            raise RuntimeError("SEC ticker catalogue did not contain the expected fields")

        rows_by_symbol: dict[str, tuple[str, str, str | None]] = {}
        for row in payload.get("data", []):
            symbol = str(row[field_index["ticker"]]).strip().upper()
            if not symbol:
                continue
            exchange_value = row[field_index["exchange"]]
            rows_by_symbol[symbol] = (
                str(row[field_index["cik"]]).zfill(10),
                str(row[field_index["name"]]).strip(),
                str(exchange_value).strip() if exchange_value else None,
            )

        now = datetime.now(timezone.utc)
        self._session.execute(update(SecSecurityRecord).values(active=False))
        existing = {
            security.symbol: security
            for security in self._session.scalars(select(SecSecurityRecord)).all()
        }
        for symbol, (cik, name, exchange) in rows_by_symbol.items():
            security = existing.get(symbol)
            if security is None:
                security = SecSecurityRecord(
                    cik=cik,
                    symbol=symbol,
                    legal_name=name,
                    exchange=exchange,
                    active=True,
                    updated_at=now,
                )
                self._session.add(security)
            else:
                security.cik = cik
                security.legal_name = name
                security.exchange = exchange
                security.active = True
                security.updated_at = now

        self._session.commit()
        return len(rows_by_symbol)

    def search(self, query: str, limit: int = 12) -> list[SecuritySearchResult]:
        normalized = query.strip().upper()
        if not normalized:
            return []

        symbol_prefix = f"{normalized}%"
        name_pattern = f"%{query.strip().lower()}%"
        statement = (
            select(SecSecurityRecord, WatchlistRecord)
            .outerjoin(
                WatchlistRecord,
                WatchlistRecord.security_id == SecSecurityRecord.id,
            )
            .where(
                SecSecurityRecord.active.is_(True),
                or_(
                    func.upper(SecSecurityRecord.symbol).like(symbol_prefix),
                    func.lower(SecSecurityRecord.legal_name).like(name_pattern),
                ),
            )
            .order_by(
                case(
                    (func.upper(SecSecurityRecord.symbol) == normalized, 0),
                    (func.upper(SecSecurityRecord.symbol).like(symbol_prefix), 1),
                    else_=2,
                ),
                SecSecurityRecord.symbol,
            )
            .limit(max(1, min(limit, 25)))
        )
        return [
            SecuritySearchResult(
                cik=security.cik,
                symbol=security.symbol,
                name=security.legal_name,
                exchange=security.exchange,
                in_watchlist=watchlist is not None,
                filing_status=watchlist.ingestion_status if watchlist else None,
            )
            for security, watchlist in self._session.execute(statement).all()
        ]
