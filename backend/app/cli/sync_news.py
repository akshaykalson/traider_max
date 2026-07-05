import argparse

from app.config import get_settings
from app.database import SessionLocal, init_database
from app.services.news_service import NewsService


def main() -> None:
    parser = argparse.ArgumentParser(description="Synchronize open company-news metadata.")
    parser.add_argument("--symbols", nargs="+", required=True)
    args = parser.parse_args()
    init_database()
    with SessionLocal() as session:
        service = NewsService(session, get_settings())
        for symbol in args.symbols:
            try:
                count = service.sync_symbol(symbol)
                print(f"{symbol.upper()}: synchronized {count} news records")
            except Exception as error:
                session.rollback()
                print(f"{symbol.upper()}: news unavailable ({error})")


if __name__ == "__main__":
    main()
