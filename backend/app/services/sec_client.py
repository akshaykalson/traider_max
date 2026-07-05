import time
from dataclasses import dataclass
from datetime import date
from typing import Any

import httpx


SEC_DATA_BASE_URL = "https://data.sec.gov"
SEC_ARCHIVE_BASE_URL = "https://www.sec.gov/Archives/edgar/data"
SEC_TICKER_EXCHANGE_URL = "https://www.sec.gov/files/company_tickers_exchange.json"


@dataclass(frozen=True)
class SecFiling:
    form: str
    accession_number: str
    filed_at: date
    period_end: date
    primary_document: str

    @property
    def fiscal_year(self) -> int:
        return self.period_end.year


class SecEdgarClient:
    def __init__(self, user_agent: str) -> None:
        if "example.invalid" in user_agent:
            raise ValueError(
                "SEC_USER_AGENT must identify this application and contain a real contact email."
            )

        self._client = httpx.Client(
            headers={
                "User-Agent": user_agent,
                "Accept-Encoding": "gzip, deflate",
                "Accept": "application/json, text/html;q=0.9, */*;q=0.8",
            },
            follow_redirects=True,
            timeout=httpx.Timeout(45.0),
        )
        self._last_request_at = 0.0

    def __enter__(self) -> "SecEdgarClient":
        return self

    def __exit__(self, *_args: object) -> None:
        self._client.close()

    def get_submissions(self, cik: str) -> dict[str, Any]:
        return self._get_json(f"{SEC_DATA_BASE_URL}/submissions/CIK{cik.zfill(10)}.json")

    def get_company_facts(self, cik: str) -> dict[str, Any]:
        return self._get_json(
            f"{SEC_DATA_BASE_URL}/api/xbrl/companyfacts/CIK{cik.zfill(10)}.json"
        )

    def get_ticker_exchange_catalog(self) -> dict[str, Any]:
        return self._get_json(SEC_TICKER_EXCHANGE_URL)

    def download_filing(self, url: str) -> bytes:
        return self._request(url).content

    def filing_url(self, cik: str, filing: SecFiling) -> str:
        accession_path = filing.accession_number.replace("-", "")
        return f"{SEC_ARCHIVE_BASE_URL}/{int(cik)}/{accession_path}/{filing.primary_document}"

    def latest_10k_filings(self, submissions: dict[str, Any], limit: int) -> list[SecFiling]:
        return self.latest_filings(submissions, {"10-K": limit})

    def latest_filings(
        self,
        submissions: dict[str, Any],
        form_limits: dict[str, int],
    ) -> list[SecFiling]:
        recent = submissions.get("filings", {}).get("recent", {})
        forms = recent.get("form", [])
        filings: list[SecFiling] = []
        counts = {form: 0 for form in form_limits}

        for index, form in enumerate(forms):
            if form not in form_limits or counts[form] >= form_limits[form]:
                continue

            filings.append(
                SecFiling(
                    form=form,
                    accession_number=recent["accessionNumber"][index],
                    filed_at=date.fromisoformat(recent["filingDate"][index]),
                    period_end=date.fromisoformat(recent["reportDate"][index]),
                    primary_document=recent["primaryDocument"][index],
                )
            )
            counts[form] += 1
            if all(counts[key] >= value for key, value in form_limits.items()):
                break

        return filings

    def _get_json(self, url: str) -> dict[str, Any]:
        return self._request(url).json()

    def _request(self, url: str) -> httpx.Response:
        elapsed = time.monotonic() - self._last_request_at
        if elapsed < 0.12:
            time.sleep(0.12 - elapsed)

        response = self._client.get(url)
        self._last_request_at = time.monotonic()
        response.raise_for_status()
        return response
