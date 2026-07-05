from app.main import app
from app.services.analysis_service import _parse_analysis_narrative
from fastapi.testclient import TestClient


client = TestClient(app)


def test_analysis_uses_controlled_tool_workflow_without_evidence() -> None:
    response = client.get("/stock/AAPL/analysis")

    assert response.status_code == 200
    payload = response.json()
    assert payload["symbol"] == "AAPL"
    assert payload["status"] == "fallback"
    assert payload["report"]["summary"]
    assert [item["tool"] for item in payload["tool_trace"]] == [
        "get_financial_metrics",
        "get_technical_indicators",
        "search_sec_filings",
    ]


def test_unknown_stock_analysis_returns_not_found() -> None:
    response = client.get("/stock/UNKNOWN/analysis")

    assert response.status_code == 404


def test_analysis_parser_accepts_fenced_wrapped_json() -> None:
    narrative = _parse_analysis_narrative(
        """```json
        {"report": {
          "analysis_summary": "Margins are strong.",
          "strengths": ["Operating margin"],
          "risks": ["Valuation"],
          "technical_summary": "Momentum is neutral.",
          "citations": [{"citation_id": "filing:item_7:1"}]
        }}
        ```"""
    )

    assert narrative.summary == "Margins are strong."
    assert narrative.green_flags == ["Operating margin"]
    assert narrative.red_flags == ["Valuation"]
    assert narrative.citation_ids == ["filing:item_7:1"]
