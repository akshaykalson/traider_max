import hashlib
import json
from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal, InvalidOperation
from pathlib import Path
from typing import Any

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.config import Settings
from app.database_models import CompanyRecord, FilingRecord, FinancialFactRecord, SecSecurityRecord
from app.services.sec_client import SecEdgarClient, SecFiling
from app.services.sec_concepts import CONCEPT_LABELS, SEC_CONCEPTS, ConceptSpec


class NoAnnualFilingsError(RuntimeError):
    pass


@dataclass(frozen=True)
class ExtractedFact:
    code: str
    label: str
    statement: str
    source_concept: str
    unit: str
    value: Decimal
    period_start: date | None
    period_end: date
    derived: bool = False
    derivation: str | None = None


class SecIngestionService:
    def __init__(self, session: Session, settings: Settings) -> None:
        self._session = session
        self._settings = settings
        self._settings.sec_data_dir.mkdir(parents=True, exist_ok=True)

    def sync_symbols(self, symbols: list[str]) -> dict[str, int]:
        result: dict[str, int] = {}
        for symbol in symbols:
            normalized = symbol.upper()
            security = self._session.scalar(
                select(SecSecurityRecord).where(SecSecurityRecord.symbol == normalized)
            )
            if security is None:
                raise ValueError(f"Ticker {normalized} is not present in the SEC catalogue")
            result[normalized] = self.sync_security(normalized, security.cik)
        return result

    def sync_security(self, symbol: str, cik: str) -> int:
        with SecEdgarClient(self._settings.sec_user_agent) as client:
            submissions = client.get_submissions(cik)
            company_facts = client.get_company_facts(cik)
            filings = client.latest_filings(
                submissions,
                {
                    "10-K": self._settings.sec_filing_years,
                    "10-Q": self._settings.sec_quarterly_periods,
                    "8-K": self._settings.sec_event_filings,
                },
            )
            if not any(filing.form == "10-K" for filing in filings):
                raise NoAnnualFilingsError(
                    f"SEC returned no 10-K filings for {symbol}; the issuer may report on another annual form."
                )

            self._write_json(self._raw_path(symbol, "submissions.json"), submissions)
            self._write_json(self._raw_path(symbol, "companyfacts.json"), company_facts)

            company = self._upsert_company(symbol, cik, submissions)
            selected_accessions = {filing.accession_number for filing in filings}

            for filing in filings:
                self._upsert_filing(client, company, filing, company_facts)

            self._session.flush()
            self._derive_discrete_quarter_facts(company)

        stale_filings = self._session.scalars(
            select(FilingRecord).where(
                FilingRecord.company_id == company.id,
                FilingRecord.form.in_(("10-K", "10-Q", "8-K")),
                FilingRecord.accession_number.not_in(selected_accessions),
            )
        ).all()
        for stale in stale_filings:
            self._session.delete(stale)

        self._session.commit()
        return sum(filing.form in ("10-K", "10-Q") for filing in filings)

    def _upsert_company(
        self,
        symbol: str,
        cik: str,
        submissions: dict[str, Any],
    ) -> CompanyRecord:
        company = self._session.scalar(select(CompanyRecord).where(CompanyRecord.cik == cik))
        if company is None:
            company = CompanyRecord(cik=cik, symbol=symbol, legal_name=submissions["name"])
            self._session.add(company)

        if not company.symbol:
            company.symbol = symbol
        company.legal_name = submissions["name"]
        company.exchange = next(iter(submissions.get("exchanges", [])), None)
        company.sic = submissions.get("sic") or None
        company.sic_description = submissions.get("sicDescription") or None
        company.updated_at = datetime.now(timezone.utc)
        self._session.flush()
        return company

    def _upsert_filing(
        self,
        client: SecEdgarClient,
        company: CompanyRecord,
        filing: SecFiling,
        company_facts: dict[str, Any],
    ) -> FilingRecord:
        fiscal_year, fiscal_period, period_start = self._filing_metadata(company_facts, filing)
        record = self._session.scalar(
            select(FilingRecord).where(
                FilingRecord.accession_number == filing.accession_number
            )
        )
        if record is None:
            record = FilingRecord(
                company_id=company.id,
                accession_number=filing.accession_number,
                form=filing.form,
                fiscal_year=fiscal_year,
                fiscal_period=fiscal_period,
                period_start=period_start,
                filed_at=filing.filed_at,
                period_end=filing.period_end,
                primary_document=filing.primary_document,
                source_url="",
                retrieved_at=datetime.now(timezone.utc),
            )
            self._session.add(record)

        source_url = client.filing_url(company.cik, filing)
        relative_path = Path("filings") / company.symbol / filing.accession_number / filing.primary_document
        document_path = self._settings.sec_data_dir / relative_path
        document_path.parent.mkdir(parents=True, exist_ok=True)
        if not document_path.exists():
            document_path.write_bytes(client.download_filing(source_url))

        content = document_path.read_bytes()
        record.company_id = company.id
        record.form = filing.form
        record.fiscal_year = fiscal_year
        record.fiscal_period = fiscal_period
        record.period_start = period_start
        record.filed_at = filing.filed_at
        record.period_end = filing.period_end
        record.primary_document = filing.primary_document
        record.source_url = source_url
        record.local_path = relative_path.as_posix()
        record.content_sha256 = hashlib.sha256(content).hexdigest()
        record.content_bytes = len(content)
        record.retrieved_at = datetime.now(timezone.utc)
        self._session.flush()

        self._session.execute(
            delete(FinancialFactRecord).where(FinancialFactRecord.filing_id == record.id)
        )
        extracted = self._extract_filing_facts(company_facts, filing)
        for fact in extracted.values():
            self._session.add(
                FinancialFactRecord(
                    filing_id=record.id,
                    canonical_concept=fact.code,
                    statement_type=fact.statement,
                    label=fact.label,
                    source_concept=fact.source_concept,
                    unit=fact.unit,
                    value=fact.value,
                    period_start=fact.period_start,
                    period_end=fact.period_end,
                    derived=fact.derived,
                    derivation=fact.derivation,
                )
            )
        return record

    def _extract_filing_facts(
        self,
        company_facts: dict[str, Any],
        filing: SecFiling,
    ) -> dict[str, ExtractedFact]:
        if filing.form == "8-K":
            return {}
        facts: dict[str, ExtractedFact] = {}
        for spec in SEC_CONCEPTS:
            fact = self._extract_concept(company_facts, filing, spec)
            if fact is not None:
                facts[spec.code] = fact

        self._derive(facts, "gross_profit", "income", "USD", "revenue - cost_of_revenue", lambda: facts["revenue"].value - facts["cost_of_revenue"].value, filing)
        self._derive(facts, "total_liabilities", "balance_sheet", "USD", "total_assets - equity", lambda: facts["total_assets"].value - facts["equity"].value, filing)

        if "reported_total_debt" in facts:
            self._derive(
                facts,
                "total_debt",
                "balance_sheet",
                "USD",
                "reported_total_debt",
                lambda: facts["reported_total_debt"].value,
                filing,
            )
        else:
            debt_parts = [
                code
                for code in ("short_term_borrowings", "long_term_debt_current", "long_term_debt_noncurrent")
                if code in facts
            ]
            if debt_parts:
                self._derive(
                    facts,
                    "total_debt",
                    "balance_sheet",
                    "USD",
                    " + ".join(debt_parts),
                    lambda: sum((facts[code].value for code in debt_parts), Decimal(0)),
                    filing,
                )

        self._derive(
            facts,
            "free_cash_flow",
            "cash_flow",
            "USD",
            "operating_cash_flow - capital_expenditure",
            lambda: facts["operating_cash_flow"].value - facts["capital_expenditure"].value,
            filing,
        )
        self._derive(
            facts,
            "ebitda",
            "income",
            "USD",
            "operating_income + depreciation_amortization",
            lambda: facts["operating_income"].value + facts["depreciation_amortization"].value,
            filing,
        )
        self._derive(
            facts,
            "invested_capital",
            "balance_sheet",
            "USD",
            "total_debt + equity - cash",
            lambda: facts["total_debt"].value + facts["equity"].value - facts["cash"].value,
            filing,
        )
        return facts

    def _extract_concept(
        self,
        company_facts: dict[str, Any],
        filing: SecFiling,
        spec: ConceptSpec,
    ) -> ExtractedFact | None:
        us_gaap = company_facts.get("facts", {}).get("us-gaap", {})
        for alias in spec.aliases:
            concept = us_gaap.get(alias)
            if not concept:
                continue

            candidates = concept.get("units", {}).get(spec.unit, [])
            matching: list[dict[str, Any]] = []
            for candidate in candidates:
                if candidate.get("accn") != filing.accession_number:
                    continue
                if candidate.get("form") != filing.form:
                    continue
                if candidate.get("end") != filing.period_end.isoformat():
                    continue
                if spec.duration:
                    start = candidate.get("start")
                    if not start:
                        continue
                    duration_days = (filing.period_end - date.fromisoformat(start)).days
                    if filing.form == "10-K" and not 300 <= duration_days <= 430:
                        continue
                    if filing.form == "10-Q" and not 70 <= duration_days <= 300:
                        continue
                matching.append(candidate)

            if not matching:
                continue

            if spec.duration:
                candidate = min(
                    matching,
                    key=lambda item: (
                        (filing.period_end - date.fromisoformat(item["start"])).days,
                        -int(item.get("filed", "1900-01-01").replace("-", "")),
                    ),
                )
            else:
                candidate = max(matching, key=lambda item: item.get("filed", ""))
            try:
                value = Decimal(str(candidate["val"]))
            except (InvalidOperation, KeyError):
                continue

            return ExtractedFact(
                code=spec.code,
                label=spec.label,
                statement=spec.statement,
                source_concept=alias,
                unit=spec.unit,
                value=value,
                period_start=(date.fromisoformat(candidate["start"]) if candidate.get("start") else None),
                period_end=filing.period_end,
            )
        return None

    def _derive(
        self,
        facts: dict[str, ExtractedFact],
        code: str,
        statement: str,
        unit: str,
        formula: str,
        calculate: Any,
        filing: SecFiling,
    ) -> None:
        if code in facts:
            return
        try:
            value = calculate()
        except KeyError:
            return
        facts[code] = ExtractedFact(
            code=code,
            label=CONCEPT_LABELS.get(code, code.replace("_", " ").title()),
            statement=statement,
            source_concept=f"derived:{formula}",
            unit=unit,
            value=value,
            period_start=next(
                (
                    facts[token].period_start
                    for token in formula.replace("+", " ").replace("-", " ").split()
                    if token in facts and facts[token].period_start is not None
                ),
                None,
            ),
            period_end=filing.period_end,
            derived=True,
            derivation=formula,
        )

    def _filing_metadata(
        self,
        company_facts: dict[str, Any],
        filing: SecFiling,
    ) -> tuple[int, str | None, date | None]:
        us_gaap = company_facts.get("facts", {}).get("us-gaap", {})
        for spec in SEC_CONCEPTS:
            for alias in spec.aliases:
                concept = us_gaap.get(alias, {})
                for candidates in concept.get("units", {}).values():
                    for candidate in candidates:
                        if candidate.get("accn") != filing.accession_number:
                            continue
                        if candidate.get("end") != filing.period_end.isoformat():
                            continue
                        fiscal_year = int(candidate.get("fy") or filing.fiscal_year)
                        fiscal_period = candidate.get("fp")
                        period_start = (
                            date.fromisoformat(candidate["start"])
                            if candidate.get("start")
                            else None
                        )
                        return fiscal_year, fiscal_period, period_start
        return filing.fiscal_year, "FY" if filing.form == "10-K" else None, None

    def _derive_discrete_quarter_facts(self, company: CompanyRecord) -> None:
        filings = self._session.scalars(
            select(FilingRecord)
            .where(FilingRecord.company_id == company.id, FilingRecord.form == "10-Q")
            .order_by(FilingRecord.fiscal_year, FilingRecord.period_end)
        ).all()
        snapshots = {
            (filing.id, fact.canonical_concept): (
                Decimal(fact.value),
                fact.period_start,
                fact.period_end,
            )
            for filing in filings
            for fact in filing.facts
        }
        for filing in filings:
            for fact in filing.facts:
                original = snapshots.get((filing.id, fact.canonical_concept))
                if original is None or original[1] is None:
                    continue
                duration = (original[2] - original[1]).days
                if duration <= 120:
                    continue
                prior_options = [
                    (prior, snapshots.get((prior.id, fact.canonical_concept)))
                    for prior in filings
                    if prior.fiscal_year == filing.fiscal_year and prior.period_end < filing.period_end
                ]
                prior_options = [item for item in prior_options if item[1] and item[1][1] == original[1]]
                if not prior_options:
                    continue
                prior, prior_value = max(prior_options, key=lambda item: item[0].period_end)
                fact.value = original[0] - prior_value[0]
                fact.period_start = prior.period_end + timedelta(days=1)
                fact.derived = True
                fact.derivation = f"reported {filing.fiscal_period or 'quarter'} YTD - prior YTD"

    def _raw_path(self, symbol: str, filename: str) -> Path:
        return self._settings.sec_data_dir / "raw" / symbol / filename

    @staticmethod
    def _write_json(path: Path, payload: dict[str, Any]) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
