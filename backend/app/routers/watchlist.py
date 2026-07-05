from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_database_session
from app.models import StockProfile, WatchlistAddRequest, WatchlistRemoveResponse
from app.services.watchlist_service import UnknownSecurityError, WatchlistService


router = APIRouter(prefix="/watchlist", tags=["watchlist"])


@router.post("", response_model=StockProfile, response_model_by_alias=True, status_code=status.HTTP_201_CREATED)
def add_to_watchlist(
    request: WatchlistAddRequest,
    session: Session = Depends(get_database_session),
) -> StockProfile:
    try:
        return WatchlistService(session, get_settings()).add(request.symbol)
    except UnknownSecurityError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error


@router.delete("/{symbol}", response_model=WatchlistRemoveResponse)
def remove_from_watchlist(
    symbol: str,
    session: Session = Depends(get_database_session),
) -> WatchlistRemoveResponse:
    normalized = symbol.upper()
    if not WatchlistService(session, get_settings()).remove(normalized):
        raise HTTPException(
            status_code=404,
            detail=f"Ticker {normalized} is not in the watch list",
        )
    return WatchlistRemoveResponse(removed_symbol=normalized)
