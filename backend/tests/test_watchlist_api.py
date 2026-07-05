from fastapi.testclient import TestClient

from app.database import SessionLocal
from app.database_models import IngestionJobRecord, SecSecurityRecord
from app.main import app


client = TestClient(app)


def test_search_finds_ticker_and_marks_existing_watchlist_item() -> None:
    response = client.get("/securities/search", params={"q": "apple"})

    assert response.status_code == 200
    payload = response.json()
    assert payload[0]["symbol"] == "AAPL"
    assert payload[0]["in_watchlist"] is True


def test_add_and_remove_dynamic_watchlist_stock() -> None:
    with SessionLocal() as session:
        apple = session.query(SecSecurityRecord).filter_by(symbol="AAPL").one()
        session.add(
            SecSecurityRecord(
                cik="0001018724",
                symbol="AMZN",
                legal_name="Amazon.com, Inc.",
                exchange="Nasdaq",
                active=True,
                updated_at=apple.updated_at,
            )
        )
        session.commit()

    add_response = client.post("/watchlist", json={"symbol": "amzn"})

    assert add_response.status_code == 201
    assert add_response.json()["symbol"] == "AMZN"
    assert add_response.json()["marketDataStatus"] == "pending"
    assert add_response.json()["filingStatus"] == "importing"
    assert add_response.json()["ingestionStage"] == "queued"
    with SessionLocal() as session:
        assert session.query(IngestionJobRecord).count() == 1

    watchlist_response = client.get("/stock")
    assert "AMZN" in {stock["symbol"] for stock in watchlist_response.json()}

    remove_response = client.delete("/watchlist/AMZN")
    assert remove_response.status_code == 200
    assert remove_response.json() == {"removed_symbol": "AMZN"}
    assert "AMZN" not in {stock["symbol"] for stock in client.get("/stock").json()}
