from datetime import datetime, time, timezone
from email.utils import parsedate_to_datetime
from urllib.parse import urlparse
from xml.etree import ElementTree

import httpx
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import Settings
from app.database_models import CompanyNewsRecord, CompanyRecord, FilingRecord, SecSecurityRecord
from app.models import CompanyNewsItem, CompanyNewsResponse


GDELT_DOC_URL = "https://api.gdeltproject.org/api/v2/doc/doc"


class NewsService:
    def __init__(self, session: Session, settings: Settings) -> None:
        self._session = session
        self._settings = settings

    def sync_symbol(self, symbol: str) -> int:
        security = self._session.scalar(
            select(SecSecurityRecord).where(SecSecurityRecord.symbol == symbol.upper())
        )
        if security is None:
            return 0
        company = self._session.scalar(select(CompanyRecord).where(CompanyRecord.cik == security.cik))
        company_name = company.legal_name if company is not None else security.legal_name
        query_name = company_name.replace(" Inc.", "").replace(" Corporation", "").replace(" Corp.", "")
        with httpx.Client(timeout=30, follow_redirects=True) as client:
            try:
                articles = self._fetch_gdelt(client, query_name)
            except (httpx.HTTPError, ValueError):
                articles = self._fetch_google_news(client, query_name, security.symbol)

        retrieved_at = datetime.now(timezone.utc)
        stored = 0
        for article in articles:
            url = str(article.get("url") or "").strip()
            title = str(article.get("title") or "").strip()
            if not url or not title:
                continue
            published_at = _parse_gdelt_date(str(article.get("seendate") or ""))
            provider = str(article.get("provider") or "gdelt")
            record = self._session.scalar(
                select(CompanyNewsRecord).where(
                    CompanyNewsRecord.provider == provider,
                    CompanyNewsRecord.url == url,
                )
            )
            if record is None:
                record = CompanyNewsRecord(
                    security_id=security.id,
                    provider=provider,
                    title=title,
                    url=url,
                    published_at=published_at,
                    retrieved_at=retrieved_at,
                )
                self._session.add(record)
            record.security_id = security.id
            record.title = title
            record.source_domain = article.get("domain") or urlparse(url).netloc
            record.published_at = published_at
            record.image_url = article.get("socialimage") or None
            record.language = article.get("language") or None
            record.source_country = article.get("sourcecountry") or None
            record.retrieved_at = retrieved_at
            stored += 1
        self._session.commit()
        return stored

    def _fetch_gdelt(self, client: httpx.Client, query_name: str) -> list[dict[str, object]]:
        response = client.get(
            GDELT_DOC_URL,
            params={
                "query": f'"{query_name}"',
                "mode": "ArtList",
                "format": "json",
                "maxrecords": self._settings.news_max_records,
                "sort": "datedesc",
                "timespan": "3months",
            },
            headers={"User-Agent": "trAIder-capstone/0.2"},
        )
        response.raise_for_status()
        return [dict(article, provider="gdelt") for article in response.json().get("articles", [])]

    def _fetch_google_news(
        self,
        client: httpx.Client,
        query_name: str,
        symbol: str,
    ) -> list[dict[str, object]]:
        response = client.get(
            "https://news.google.com/rss/search",
            params={"q": f'"{query_name}" {symbol} stock', "hl": "en-US", "gl": "US", "ceid": "US:en"},
            headers={"User-Agent": "Mozilla/5.0 trAIder-capstone/0.2"},
        )
        response.raise_for_status()
        root = ElementTree.fromstring(response.content)
        articles: list[dict[str, object]] = []
        for item in root.findall("./channel/item")[: self._settings.news_max_records]:
            source = item.find("source")
            published = item.findtext("pubDate") or ""
            articles.append(
                {
                    "provider": "google_news_rss",
                    "title": item.findtext("title") or "",
                    "url": item.findtext("link") or "",
                    "domain": source.text if source is not None else "news.google.com",
                    "seendate": parsedate_to_datetime(published).astimezone(timezone.utc).strftime("%Y%m%dT%H%M%SZ") if published else "",
                    "language": "English",
                    "sourcecountry": "United States",
                }
            )
        return articles

    def get_news(self, symbol: str) -> CompanyNewsResponse | None:
        security = self._session.scalar(
            select(SecSecurityRecord).where(SecSecurityRecord.symbol == symbol.upper())
        )
        if security is None:
            return None
        company = self._session.scalar(select(CompanyRecord).where(CompanyRecord.cik == security.cik))
        news = self._session.scalars(
            select(CompanyNewsRecord)
            .where(CompanyNewsRecord.security_id == security.id)
            .order_by(CompanyNewsRecord.published_at.desc())
            .limit(max(1, self._settings.news_max_records - 4))
        ).all()
        events = (
            self._session.scalars(
                select(FilingRecord)
                .where(FilingRecord.company_id == company.id, FilingRecord.form == "8-K")
                .order_by(FilingRecord.filed_at.desc())
                .limit(4)
            ).all()
            if company is not None
            else []
        )
        items = [
            CompanyNewsItem(
                kind="news",
                title=item.title,
                url=item.url,
                source_domain=item.source_domain,
                published_at=item.published_at,
                image_url=item.image_url,
                language=item.language,
                source_country=item.source_country,
                provider=item.provider,
            )
            for item in news
        ]
        items.extend(
            CompanyNewsItem(
                kind="sec_event",
                title=f"{security.symbol} filed Form 8-K",
                url=filing.source_url,
                source_domain="sec.gov",
                published_at=datetime.combine(filing.filed_at, time.min, tzinfo=timezone.utc),
                image_url=None,
                language="English",
                source_country="United States",
                provider="SEC EDGAR",
            )
            for filing in events
        )
        items.sort(key=lambda item: item.published_at, reverse=True)
        return CompanyNewsResponse(
            symbol=security.symbol,
            items=items[: self._settings.news_max_records],
            generated_at=datetime.now(timezone.utc),
        )


def _parse_gdelt_date(value: str) -> datetime:
    try:
        return datetime.strptime(value, "%Y%m%dT%H%M%SZ").replace(tzinfo=timezone.utc)
    except ValueError:
        return datetime.now(timezone.utc)
