import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import get_settings
from app.database import init_database
from app.routers.stock import router as stock_router
from app.routers.securities import router as securities_router
from app.routers.watchlist import router as watchlist_router


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_database()
    yield


app = FastAPI(
    title="trAIder API",
    description="Python backend for stock research, AI briefings, and future local LLM workflows.",
    version="0.2.0",
    lifespan=lifespan,
)

cors_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000",
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def health_check() -> dict[str, str]:
    return {"service": "trAIder API", "status": "ok"}


app.include_router(stock_router)
app.include_router(securities_router)
app.include_router(watchlist_router)

filing_directory = get_settings().sec_data_dir / "filings"
filing_directory.mkdir(parents=True, exist_ok=True)
app.mount("/filings", StaticFiles(directory=filing_directory, html=True), name="filings")
