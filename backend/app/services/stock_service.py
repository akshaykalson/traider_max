from app.database_models import CompanyRecord, SecSecurityRecord, WatchlistRecord
from app.models import StockProfile
from app.services.market_data_service import MarketSummary


class StockService:
    def __init__(self) -> None:
        self._saved_profiles = {
            stock.symbol: stock
            for stock in (
                StockProfile(
                    symbol="AAPL",
                    name="Apple Inc.",
                    price=178.25,
                    change=2.45,
                    changePercent=1.39,
                    description="Apple designs, manufactures, and markets consumer electronics, software, and services.",
                    marketCap="2.85T",
                    peRatio="29.40",
                    volume="52.3M",
                    high52Week="$199.62",
                    low52Week="$164.08",
                    sector="Technology",
                    exchange="Nasdaq",
                ),
                StockProfile(
                    symbol="MSFT",
                    name="Microsoft Corp.",
                    price=402.12,
                    change=5.67,
                    changePercent=1.43,
                    description="Microsoft develops software, cloud services, devices, and business solutions.",
                    marketCap="3.12T",
                    peRatio="36.50",
                    volume="22.1M",
                    high52Week="$420.82",
                    low52Week="$310.20",
                    sector="Technology",
                    exchange="Nasdaq",
                ),
                StockProfile(
                    symbol="TSLA",
                    name="Tesla Inc.",
                    price=175.40,
                    change=-3.50,
                    changePercent=-1.96,
                    description="Tesla designs and sells electric vehicles and energy generation and storage systems.",
                    marketCap="550.4B",
                    peRatio="42.30",
                    volume="95.2M",
                    high52Week="$299.29",
                    low52Week="$152.37",
                    sector="Automotive",
                    exchange="Nasdaq",
                ),
            )
        }

    def build_profile(
        self,
        security: SecSecurityRecord,
        watchlist: WatchlistRecord,
        company: CompanyRecord | None,
        market: MarketSummary | None = None,
    ) -> StockProfile:
        saved = self._saved_profiles.get(security.symbol)
        filing_update = {
            "filing_status": watchlist.ingestion_status,
            "filing_count": watchlist.filing_count,
            "filing_error": watchlist.ingestion_error,
            "ingestion_stage": watchlist.ingestion_stage,
            "exchange": security.exchange or "",
        }
        if market is not None:
            filing_update.update(
                {
                    "price": market.price,
                    "change": market.change,
                    "change_percent": market.change_percent,
                    "market_cap": market.market_cap,
                    "pe_ratio": market.pe_ratio,
                    "volume": market.volume,
                    "high_52_week": market.high_52_week,
                    "low_52_week": market.low_52_week,
                    "market_data_status": "eod",
                }
            )
        if saved is not None:
            return saved.model_copy(update=filing_update)

        sector = company.sic_description if company and company.sic_description else "SEC classification pending"
        description = (
            f"{security.legal_name} is mapped to SEC CIK {security.cik}. "
            "Market-price and descriptive profile data will be added with the market-data integration."
        )
        return StockProfile(
            symbol=security.symbol,
            name=security.legal_name,
            price=0,
            change=0,
            changePercent=0,
            description=description,
            marketCap="Price data required",
            peRatio="Price data required",
            volume="Price data required",
            high52Week="Price data required",
            low52Week="Price data required",
            sector=sector,
            exchange=security.exchange or "",
            marketDataStatus="eod" if market is not None else "pending",
            filingStatus=watchlist.ingestion_status,
            filingCount=watchlist.filing_count,
            filingError=watchlist.ingestion_error,
            ingestionStage=watchlist.ingestion_stage,
        ).model_copy(update=filing_update)
