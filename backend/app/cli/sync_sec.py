import argparse

from app.config import get_settings
from app.database import SessionLocal, init_database
from app.database_models import SecSecurityRecord
from app.services.ticker_catalog_service import TickerCatalogService
from app.services.watchlist_service import WatchlistService
from app.services.sec_ingestion import SecIngestionService


def main() -> None:
    parser = argparse.ArgumentParser(description="Cache SEC 10-K filings and normalized facts.")
    parser.add_argument(
        "--symbols",
        nargs="+",
        default=["AAPL", "MSFT", "TSLA"],
        help="US equity symbols to place in the default watch list and ingest.",
    )
    args = parser.parse_args()

    init_database()
    with SessionLocal() as session:
        settings = get_settings()
        catalog_count = TickerCatalogService(session, settings).sync()
        print(f"SEC ticker catalogue: synchronized {catalog_count} securities")
        watchlist = WatchlistService(session, settings)
        for symbol in args.symbols:
            profile = watchlist.add(symbol, force_refresh=True)
            security = session.query(SecSecurityRecord).filter_by(symbol=profile.symbol).one()
            filing_count = SecIngestionService(session, settings).sync_security(
                profile.symbol,
                security.cik,
            )
            print(
                f"{profile.symbol}: synchronized {filing_count} annual and quarterly financial filings"
            )


if __name__ == "__main__":
    main()
