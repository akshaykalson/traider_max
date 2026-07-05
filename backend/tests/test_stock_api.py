from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_health_check() -> None:
    response = client.get("/")

    assert response.status_code == 200
    assert response.json() == {"service": "trAIder API", "status": "ok"}


def test_frontend_origin_is_allowed_by_cors() -> None:
    response = client.options(
        "/stock",
        headers={
            "Origin": "http://127.0.0.1:3000",
            "Access-Control-Request-Method": "GET",
        },
    )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://127.0.0.1:3000"


def test_get_all_stocks_uses_frontend_contract() -> None:
    response = client.get("/stock")

    assert response.status_code == 200
    payload = response.json()
    assert len(payload) == 3
    assert payload[0]["symbol"] == "AAPL"
    assert "changePercent" in payload[0]
    assert "marketCap" in payload[0]


def test_get_single_stock_is_case_insensitive() -> None:
    response = client.get("/stock/msft")

    assert response.status_code == 200
    assert response.json()["symbol"] == "MSFT"


def test_unknown_stock_returns_404() -> None:
    response = client.get("/stock/NONE")

    assert response.status_code == 404
    assert response.json()["detail"] == "Stock with symbol NONE not found"


def test_get_briefing() -> None:
    response = client.get("/stock/AAPL/briefing")

    assert response.status_code == 200
    assert "AAPL Eos Analysis" in response.json()["briefing"]


def test_financials_require_ingested_sec_data() -> None:
    response = client.get("/stock/AAPL/financials")

    assert response.status_code == 503
    assert "has not been ingested" in response.json()["detail"]
