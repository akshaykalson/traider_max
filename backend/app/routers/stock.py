from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_database_session
from app.config import get_settings
from app.models import (
    BriefingResponse,
    CompanyNewsResponse,
    FinancialsResponse,
    StockAnalysisResponse,
    StockProfile,
    StockQuestionRequest,
    StockQuestionResponse,
)
from app.services.analysis_service import AnalysisService
from app.services.financial_service import FinancialService
from app.services.watchlist_service import WatchlistService
from app.services.news_service import NewsService


router = APIRouter(prefix="/stock", tags=["stock"])


@router.get("", response_model=list[StockProfile], response_model_by_alias=True)
def get_all_stocks(
    session: Session = Depends(get_database_session),
) -> list[StockProfile]:
    return WatchlistService(session, get_settings()).list_profiles()


@router.get("/{symbol}", response_model=StockProfile, response_model_by_alias=True)
def get_stock(
    symbol: str,
    session: Session = Depends(get_database_session),
) -> StockProfile:
    stock = WatchlistService(session, get_settings()).get_profile(symbol)
    if stock is None:
        raise HTTPException(status_code=404, detail=f"Stock with symbol {symbol.upper()} not found")
    return stock


@router.get("/{symbol}/briefing", response_model=BriefingResponse)
def get_briefing(
    symbol: str,
    session: Session = Depends(get_database_session),
) -> BriefingResponse:
    if WatchlistService(session, get_settings()).get_profile(symbol) is None:
        raise HTTPException(status_code=404, detail=f"Stock with symbol {symbol.upper()} not found")
    analysis = AnalysisService(session, get_settings()).get_analysis(symbol)
    if analysis is None:
        raise HTTPException(status_code=404, detail=f"Stock with symbol {symbol.upper()} not found")
    citations = "\n".join(
        f"- [{source.section_title} ({source.fiscal_year})]({source.source_url})"
        for source in analysis.citations
        if source.citation_id in analysis.report.citation_ids
    )
    return BriefingResponse(
        briefing=(
            f"## {analysis.symbol} Eos Analysis\n\n{analysis.report.summary}\n\n"
            f"**Market pulse:** {analysis.report.market_pulse}\n\n"
            f"### Sources\n{citations or '- No filing citation was selected.'}"
        )
    )


@router.get("/{symbol}/analysis", response_model=StockAnalysisResponse)
def get_analysis(
    symbol: str,
    force: bool = False,
    session: Session = Depends(get_database_session),
) -> StockAnalysisResponse:
    analysis = AnalysisService(session, get_settings()).get_analysis(symbol, force=force)
    if analysis is None:
        raise HTTPException(status_code=404, detail=f"Stock with symbol {symbol.upper()} not found")
    return analysis


@router.get("/{symbol}/news", response_model=CompanyNewsResponse)
def get_company_news(
    symbol: str,
    session: Session = Depends(get_database_session),
) -> CompanyNewsResponse:
    response = NewsService(session, get_settings()).get_news(symbol)
    if response is None:
        raise HTTPException(status_code=404, detail=f"Stock with symbol {symbol.upper()} not found")
    return response


@router.post("/{symbol}/ask", response_model=StockQuestionResponse)
def ask_stock_question(
    symbol: str,
    request: StockQuestionRequest,
    session: Session = Depends(get_database_session),
) -> StockQuestionResponse:
    try:
        answer = AnalysisService(session, get_settings()).ask(symbol, request.question)
    except Exception as error:
        raise HTTPException(status_code=503, detail=f"Local LLM is unavailable: {error}") from error
    if answer is None:
        raise HTTPException(status_code=404, detail=f"Stock with symbol {symbol.upper()} not found")
    return answer


@router.get("/{symbol}/financials", response_model=FinancialsResponse)
def get_financials(
    symbol: str,
    session: Session = Depends(get_database_session),
) -> FinancialsResponse:
    financials = FinancialService(session).get_financials(symbol)
    if financials is None:
        raise HTTPException(
            status_code=503,
            detail=(
                f"SEC financial data for {symbol.upper()} has not been ingested. "
                "Run the SEC synchronization job first."
            ),
        )
    return financials
