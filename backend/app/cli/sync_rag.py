import argparse

from app.config import get_settings
from app.database import SessionLocal, init_database
from app.services.filing_chunk_service import FilingChunkService


def main() -> None:
    parser = argparse.ArgumentParser(description="Parse, chunk, and embed cached SEC filings")
    parser.add_argument("--symbols", nargs="+", default=["AAPL", "MSFT", "TSLA"])
    args = parser.parse_args()
    init_database()
    with SessionLocal() as session:
        service = FilingChunkService(session, get_settings())
        for symbol in args.symbols:
            count = service.sync_symbol(symbol)
            print(f"{symbol.upper()}: synchronized {count} filing chunks")


if __name__ == "__main__":
    main()
