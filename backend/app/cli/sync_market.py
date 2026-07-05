import argparse

from app.config import get_settings
from app.database import SessionLocal, init_database
from app.services.market_data_service import MarketDataService, MarketDataUnavailableError


def main() -> None:
    parser = argparse.ArgumentParser(description="Synchronize daily market bars and derived analytics")
    parser.add_argument("--symbols", nargs="+", default=["AAPL", "MSFT", "TSLA"])
    args = parser.parse_args()
    init_database()
    with SessionLocal() as session:
        service = MarketDataService(session, get_settings())
        for symbol in args.symbols:
            try:
                count = service.sync_symbol(symbol)
                print(f"{symbol.upper()}: synchronized {count} daily bars")
            except MarketDataUnavailableError as error:
                print(f"{symbol.upper()}: market data unavailable ({error})")


if __name__ == "__main__":
    main()
