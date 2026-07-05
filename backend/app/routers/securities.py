from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_database_session
from app.models import SecuritySearchResult
from app.services.ticker_catalog_service import TickerCatalogService


router = APIRouter(prefix="/securities", tags=["securities"])


@router.get("/search", response_model=list[SecuritySearchResult])
def search_securities(
    q: str = Query(min_length=1, max_length=100),
    limit: int = Query(default=12, ge=1, le=25),
    session: Session = Depends(get_database_session),
) -> list[SecuritySearchResult]:
    return TickerCatalogService(session, get_settings()).search(q, limit)
