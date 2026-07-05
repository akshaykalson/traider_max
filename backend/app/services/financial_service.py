from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.database_models import CompanyRecord, FilingParseRecord, FilingRecord, MarketSnapshotRecord, SecSecurityRecord
from app.models import (
    FilingSummary,
    FinancialMetricHistory,
    FinancialPeriod,
    FinancialsResponse,
    FinancialValue,
    FundamentalRatio,
    FundamentalRatioGroup,
    MetricHistoryPoint,
    QuarterlyFinancialPeriod,
    QuarterlyFinancialValue,
    QuarterlyStatementSeries,
    RatioValue,
    StatementSeries,
    TtmFinancialValue,
)


STATEMENT_LAYOUT = {
    "income": (
        ("revenue", "Revenue"),
        ("cost_of_revenue", "Cost of revenue"),
        ("gross_profit", "Gross profit"),
        ("operating_income", "Operating income"),
        ("pretax_income", "Income before tax"),
        ("income_tax", "Income tax expense"),
        ("net_income", "Net income"),
        ("diluted_eps", "Diluted EPS"),
    ),
    "balance_sheet": (
        ("cash", "Cash and cash equivalents"),
        ("current_assets", "Current assets"),
        ("inventory", "Inventory"),
        ("total_assets", "Total assets"),
        ("current_liabilities", "Current liabilities"),
        ("total_liabilities", "Total liabilities"),
        ("total_debt", "Total debt"),
        ("equity", "Stockholders' equity"),
    ),
    "cash_flow": (
        ("operating_cash_flow", "Operating cash flow"),
        ("investing_cash_flow", "Investing cash flow"),
        ("financing_cash_flow", "Financing cash flow"),
        ("capital_expenditure", "Capital expenditure"),
        ("free_cash_flow", "Free cash flow"),
    ),
}

FLOW_CODES = {
    "revenue", "cost_of_revenue", "gross_profit", "operating_income", "pretax_income",
    "income_tax", "net_income", "diluted_eps", "operating_cash_flow", "investing_cash_flow",
    "financing_cash_flow", "capital_expenditure", "free_cash_flow", "ebitda",
    "depreciation_amortization", "interest_expense",
}


@dataclass(frozen=True)
class QuarterData:
    key: str
    fiscal_year: int
    fiscal_period: str
    period_start: date | None
    period_end: date
    facts: dict[str, Decimal]


RATIO_LABELS = {
    "gross_margin": "Gross Margin",
    "operating_margin": "Operating Margin",
    "net_margin": "Net Margin",
    "roe": "Return on Equity",
    "roic": "Return on Invested Capital",
    "asset_turnover": "Asset Turnover",
    "inventory_turnover": "Inventory Turnover",
    "revenue_growth": "Revenue Growth (YoY)",
    "revenue_3y_cagr": "Revenue 3Y CAGR",
    "eps_growth": "EPS Growth (YoY)",
    "eps_3y_cagr": "EPS 3Y CAGR",
    "fcf_growth": "Free Cash Flow Growth",
    "debt_to_equity": "Debt to Equity",
    "net_debt_to_ebitda": "Net Debt to EBITDA",
    "interest_coverage": "Interest Coverage",
    "current_ratio": "Current Ratio",
}


RATIO_FORMULAS = {
    "gross_margin": "gross_profit / revenue",
    "operating_margin": "operating_income / revenue",
    "net_margin": "net_income / revenue",
    "roe": "net_income / average(current_equity, prior_equity)",
    "roic": "operating_income * (1 - effective_tax_rate) / average(current_invested_capital, prior_invested_capital)",
    "asset_turnover": "revenue / average(current_total_assets, prior_total_assets)",
    "inventory_turnover": "cost_of_revenue / average(current_inventory, prior_inventory)",
    "revenue_growth": "revenue / prior_year_revenue - 1",
    "revenue_3y_cagr": "(revenue / revenue_three_years_ago)^(1/3) - 1",
    "eps_growth": "diluted_eps / prior_year_diluted_eps - 1",
    "eps_3y_cagr": "(diluted_eps / diluted_eps_three_years_ago)^(1/3) - 1",
    "fcf_growth": "free_cash_flow / prior_year_free_cash_flow - 1",
    "debt_to_equity": "total_debt / equity",
    "net_debt_to_ebitda": "(total_debt - cash) / ebitda",
    "interest_coverage": "operating_income / interest_expense",
    "current_ratio": "current_assets / current_liabilities",
}


RATIO_GROUPS = {
    "profitability": (
        "Profitability",
        ("gross_margin", "operating_margin", "net_margin", "roic", "roe"),
        "Margins and capital returns are calculated only from the selected annual 10-K facts.",
    ),
    "growth": (
        "Growth",
        ("revenue_growth", "revenue_3y_cagr", "eps_growth", "eps_3y_cagr", "fcf_growth"),
        "Growth compares fiscal years from the five-report SEC history; sign-changing values may be unavailable.",
    ),
    "financial_health": (
        "Financial Health",
        (
            "debt_to_equity",
            "net_debt_to_ebitda",
            "interest_coverage",
            "current_ratio",
            "asset_turnover",
            "inventory_turnover",
        ),
        "Liquidity, leverage, and efficiency use reported or explicitly derived annual filing values.",
    ),
}


class FinancialService:
    def __init__(self, session: Session) -> None:
        self._session = session

    def get_financials(self, symbol: str) -> FinancialsResponse | None:
        normalized_symbol = symbol.upper()
        security = self._session.scalar(
            select(SecSecurityRecord).where(SecSecurityRecord.symbol == normalized_symbol)
        )
        company_filter = (
            CompanyRecord.cik == security.cik
            if security is not None
            else CompanyRecord.symbol == normalized_symbol
        )
        company = self._session.scalar(
            select(CompanyRecord)
            .where(company_filter)
            .options(selectinload(CompanyRecord.filings).selectinload(FilingRecord.facts))
        )
        if company is None or not company.filings:
            return None

        annual_filings = sorted(
            (filing for filing in company.filings if filing.form == "10-K"),
            key=lambda item: item.period_end,
        )
        quarterly_filings = sorted(
            (filing for filing in company.filings if filing.form == "10-Q"),
            key=lambda item: item.period_end,
        )
        if not annual_filings:
            return None
        filings = annual_filings
        years = [filing.fiscal_year for filing in filings]
        values_by_year = {
            filing.fiscal_year: {
                fact.canonical_concept: Decimal(fact.value) for fact in filing.facts
            }
            for filing in filings
        }
        ratios_by_year = self._calculate_ratios(years, values_by_year)

        statements = {
            statement: [
                self._statement_series(code, label, years, values_by_year)
                for code, label in rows
                if any(code in values_by_year[year] for year in years)
            ]
            for statement, rows in STATEMENT_LAYOUT.items()
        }
        ratio_groups = {
            key: self._ratio_group(title, codes, insight, years, ratios_by_year)
            for key, (title, codes, insight) in RATIO_GROUPS.items()
        }
        quarters = self._quarterly_data(annual_filings, quarterly_filings)
        ttm_facts = self._ttm_facts(quarters)
        ratio_groups["valuation"] = self._valuation_group(
            security,
            values_by_year[years[-1]],
            ttm_facts,
        )
        parse_reports = {
            report.filing_id: report
            for report in self._session.scalars(
                select(FilingParseRecord).join(FilingRecord).where(FilingRecord.company_id == company.id)
            ).all()
        }
        document_filings = sorted(
            (filing for filing in company.filings if filing.form in ("10-K", "10-Q", "8-K")),
            key=lambda item: (item.filed_at, item.form),
            reverse=True,
        )

        return FinancialsResponse(
            symbol=normalized_symbol,
            company_name=company.legal_name,
            cik=company.cik,
            currency="USD",
            filing_count=len(annual_filings) + len(quarterly_filings),
            generated_at=datetime.now(timezone.utc),
            methodology=(
                "SEC fundamentals v2; five annual 10-K periods, eight discrete quarters, synthetic Q4, "
                "and TTM valuation using the latest end-of-day market snapshot."
            ),
            periods=[
                FinancialPeriod(
                    fiscal_year=filing.fiscal_year,
                    period_end=filing.period_end,
                    label=f"FY {filing.fiscal_year}",
                )
                for filing in filings
            ],
            filings=[
                FilingSummary(
                    accession_number=filing.accession_number,
                    form=filing.form,
                    fiscal_year=filing.fiscal_year,
                    fiscal_period=filing.fiscal_period,
                    filed_at=filing.filed_at,
                    period_end=filing.period_end,
                    source_url=filing.source_url,
                    cached_url=(f"/filings/{filing.local_path.removeprefix('filings/')}" if filing.local_path else None),
                    content_sha256=filing.content_sha256,
                    content_bytes=filing.content_bytes,
                    parse_coverage=(
                        float(parse_reports[filing.id].coverage_ratio)
                        if filing.id in parse_reports
                        else None
                    ),
                    parsed_sections=(
                        parse_reports[filing.id].section_count
                        if filing.id in parse_reports
                        else None
                    ),
                )
                for filing in document_filings
            ],
            statements=statements,
            ratio_groups=ratio_groups,
            metric_history=self._metric_history(years, values_by_year),
            quarterly_periods=[
                QuarterlyFinancialPeriod(
                    key=quarter.key,
                    fiscal_year=quarter.fiscal_year,
                    fiscal_period=quarter.fiscal_period,
                    period_start=quarter.period_start,
                    period_end=quarter.period_end,
                    label=f"FY {quarter.fiscal_year} {quarter.fiscal_period}",
                )
                for quarter in quarters
            ],
            quarterly_statements=self._quarterly_statements(quarters),
            ttm_values=self._ttm_values(ttm_facts),
        )

    def _statement_series(
        self,
        code: str,
        label: str,
        years: list[int],
        values_by_year: dict[int, dict[str, Decimal]],
    ) -> StatementSeries:
        unit = "USD/shares" if code == "diluted_eps" else "USD"
        return StatementSeries(
            code=code,
            label=label,
            unit=unit,
            values=[
                FinancialValue(
                    fiscal_year=year,
                    value=self._as_float(values_by_year[year].get(code)),
                    formatted_value=self._format_financial(values_by_year[year].get(code), unit),
                )
                for year in years
            ],
        )

    def _quarterly_data(
        self,
        annual_filings: list[FilingRecord],
        quarterly_filings: list[FilingRecord],
    ) -> list[QuarterData]:
        quarters: list[QuarterData] = []
        by_year: dict[int, list[QuarterData]] = {}
        for filing in quarterly_filings:
            fiscal_period = filing.fiscal_period if filing.fiscal_period in ("Q1", "Q2", "Q3") else None
            if fiscal_period is None:
                sequence = len(by_year.get(filing.fiscal_year, [])) + 1
                fiscal_period = f"Q{min(sequence, 3)}"
            quarter = QuarterData(
                key=f"{filing.fiscal_year}-{fiscal_period}",
                fiscal_year=filing.fiscal_year,
                fiscal_period=fiscal_period,
                period_start=filing.period_start,
                period_end=filing.period_end,
                facts={fact.canonical_concept: Decimal(fact.value) for fact in filing.facts},
            )
            quarters.append(quarter)
            by_year.setdefault(filing.fiscal_year, []).append(quarter)

        for annual in annual_filings:
            first_three = sorted(by_year.get(annual.fiscal_year, []), key=lambda item: item.period_end)
            if len(first_three) < 3:
                continue
            annual_facts = {fact.canonical_concept: Decimal(fact.value) for fact in annual.facts}
            q4_facts: dict[str, Decimal] = {}
            for code, annual_value in annual_facts.items():
                quarter_values = [quarter.facts.get(code) for quarter in first_three[:3]]
                if code in FLOW_CODES and all(value is not None for value in quarter_values):
                    q4_facts[code] = annual_value - sum(quarter_values, Decimal(0))
                elif code not in FLOW_CODES:
                    q4_facts[code] = annual_value
            quarters.append(
                QuarterData(
                    key=f"{annual.fiscal_year}-Q4",
                    fiscal_year=annual.fiscal_year,
                    fiscal_period="Q4",
                    period_start=first_three[2].period_end + timedelta(days=1),
                    period_end=annual.period_end,
                    facts=q4_facts,
                )
            )
        return sorted(quarters, key=lambda item: item.period_end)[-8:]

    def _quarterly_statements(
        self,
        quarters: list[QuarterData],
    ) -> dict[str, list[QuarterlyStatementSeries]]:
        return {
            statement: [
                QuarterlyStatementSeries(
                    code=code,
                    label=label,
                    unit="USD/shares" if code == "diluted_eps" else "USD",
                    values=[
                        QuarterlyFinancialValue(
                            period_key=quarter.key,
                            value=self._as_float(quarter.facts.get(code)),
                            formatted_value=self._format_financial(
                                quarter.facts.get(code),
                                "USD/shares" if code == "diluted_eps" else "USD",
                            ),
                        )
                        for quarter in quarters
                    ],
                )
                for code, label in rows
                if any(code in quarter.facts for quarter in quarters)
            ]
            for statement, rows in STATEMENT_LAYOUT.items()
        }

    def _ttm_facts(self, quarters: list[QuarterData]) -> dict[str, Decimal]:
        if len(quarters) < 4:
            return {}
        latest = quarters[-4:]
        codes = {code for quarter in latest for code in quarter.facts}
        output: dict[str, Decimal] = {}
        for code in codes:
            values = [quarter.facts.get(code) for quarter in latest]
            if code in FLOW_CODES and all(value is not None for value in values):
                output[code] = sum(values, Decimal(0))
            elif code not in FLOW_CODES and values[-1] is not None:
                output[code] = values[-1]
        return output

    def _ttm_values(self, facts: dict[str, Decimal]) -> list[TtmFinancialValue]:
        return [
            TtmFinancialValue(
                code=code,
                label=label,
                unit="USD/shares" if code == "diluted_eps" else "USD",
                value=self._as_float(facts.get(code)),
                formatted_value=self._format_financial(
                    facts.get(code),
                    "USD/shares" if code == "diluted_eps" else "USD",
                ),
            )
            for rows in STATEMENT_LAYOUT.values()
            for code, label in rows
            if code in facts
        ]

    def _calculate_ratios(
        self,
        years: list[int],
        facts: dict[int, dict[str, Decimal]],
    ) -> dict[int, dict[str, Decimal | None]]:
        output: dict[int, dict[str, Decimal | None]] = {}
        for index, year in enumerate(years):
            current = facts[year]
            prior = facts[years[index - 1]] if index else {}
            three_year_prior = facts.get(year - 3, {})

            tax_rate = self._divide(current.get("income_tax"), current.get("pretax_income"))
            if tax_rate is not None:
                tax_rate = min(max(tax_rate, Decimal(0)), Decimal("0.5"))

            output[year] = {
                "gross_margin": self._divide(current.get("gross_profit"), current.get("revenue")),
                "operating_margin": self._divide(current.get("operating_income"), current.get("revenue")),
                "net_margin": self._divide(current.get("net_income"), current.get("revenue")),
                "roe": self._divide(current.get("net_income"), self._average_positive(current.get("equity"), prior.get("equity"))),
                "roic": self._divide(
                    current.get("operating_income") * (Decimal(1) - tax_rate)
                    if current.get("operating_income") is not None and tax_rate is not None
                    else None,
                    self._average_positive(current.get("invested_capital"), prior.get("invested_capital")),
                ),
                "asset_turnover": self._divide(current.get("revenue"), self._average_positive(current.get("total_assets"), prior.get("total_assets"))),
                "inventory_turnover": self._divide(current.get("cost_of_revenue"), self._average_positive(current.get("inventory"), prior.get("inventory"))),
                "revenue_growth": self._growth(current.get("revenue"), prior.get("revenue")),
                "revenue_3y_cagr": self._cagr(current.get("revenue"), three_year_prior.get("revenue"), 3),
                "eps_growth": self._growth(current.get("diluted_eps"), prior.get("diluted_eps")),
                "eps_3y_cagr": self._cagr(current.get("diluted_eps"), three_year_prior.get("diluted_eps"), 3),
                "fcf_growth": self._growth(current.get("free_cash_flow"), prior.get("free_cash_flow")),
                "debt_to_equity": self._divide(current.get("total_debt"), self._positive(current.get("equity"))),
                "net_debt_to_ebitda": self._divide(
                    current.get("total_debt") - current.get("cash")
                    if current.get("total_debt") is not None and current.get("cash") is not None
                    else None,
                    self._positive(current.get("ebitda")),
                ),
                "interest_coverage": self._divide(current.get("operating_income"), self._positive(current.get("interest_expense"))),
                "current_ratio": self._divide(current.get("current_assets"), self._positive(current.get("current_liabilities"))),
            }
        return output

    def _ratio_group(
        self,
        title: str,
        codes: tuple[str, ...],
        insight: str,
        years: list[int],
        ratios_by_year: dict[int, dict[str, Decimal | None]],
    ) -> FundamentalRatioGroup:
        latest_year = years[-1]
        ratios = [self._ratio(code, years, ratios_by_year) for code in codes]
        available = [ratio for ratio in ratios if ratio.value is not None]
        score = round(
            sum({"good": 9.0, "neutral": 6.0, "bad": 3.0}[ratio.status] for ratio in available)
            / len(available),
            1,
        ) if available else 0.0
        return FundamentalRatioGroup(
            title=title,
            score=score,
            insight=f"{insight} Latest available fiscal year: {latest_year}.",
            ratios=ratios,
        )

    def _ratio(
        self,
        code: str,
        years: list[int],
        ratios_by_year: dict[int, dict[str, Decimal | None]],
    ) -> FundamentalRatio:
        latest = ratios_by_year[years[-1]].get(code)
        return FundamentalRatio(
            code=code,
            label=RATIO_LABELS[code],
            value=self._as_float(latest),
            formatted_value=self._format_ratio(code, latest),
            status=self._status(code, latest),
            formula=RATIO_FORMULAS[code],
            history=[
                RatioValue(
                    fiscal_year=year,
                    value=self._as_float(ratios_by_year[year].get(code)),
                    formatted_value=self._format_ratio(code, ratios_by_year[year].get(code)),
                )
                for year in years
                if ratios_by_year[year].get(code) is not None
            ],
        )

    def _valuation_group(
        self,
        security: SecSecurityRecord | None,
        annual_facts: dict[str, Decimal],
        ttm_facts: dict[str, Decimal] | None = None,
    ) -> FundamentalRatioGroup:
        snapshot = (
            self._session.scalar(
                select(MarketSnapshotRecord).where(MarketSnapshotRecord.security_id == security.id)
            )
            if security is not None
            else None
        )
        if snapshot is None:
            return self._valuation_pending_group()
        price = Decimal(snapshot.price)
        facts = ttm_facts or annual_facts
        shares = facts.get("diluted_shares")
        market_cap = price * shares if shares else None
        enterprise_value = (
            market_cap + facts["total_debt"] - facts["cash"]
            if market_cap is not None and "total_debt" in facts and "cash" in facts
            else None
        )
        values = {
            "pe_ratio": self._divide(price, self._positive(facts.get("diluted_eps"))),
            "ev_to_ebitda": self._divide(enterprise_value, self._positive(facts.get("ebitda"))),
            "price_to_sales": self._divide(market_cap, self._positive(facts.get("revenue"))),
        }
        definitions = (
            ("pe_ratio", "P/E Ratio", "market_price / diluted_EPS_TTM"),
            ("ev_to_ebitda", "EV/EBITDA", "(market_cap + debt - cash) / EBITDA_TTM"),
            ("price_to_sales", "Price/Sales", "market_cap / revenue_TTM"),
        )
        ratios = [
            FundamentalRatio(
                code=code,
                label=label,
                value=self._as_float(values[code]),
                formatted_value=f"{values[code]:.2f}x" if values[code] is not None else "N/A",
                status=self._valuation_status(code, values[code]),
                formula=formula,
                history=[],
            )
            for code, label, formula in definitions
        ]
        available = [ratio for ratio in ratios if ratio.value is not None]
        score = (
            round(
                sum({"good": 9.0, "neutral": 6.0, "bad": 3.0}[ratio.status] for ratio in available)
                / len(available),
                1,
            )
            if available
            else 0
        )
        return FundamentalRatioGroup(
            title="Valuation",
            score=score,
            insight=(
                f"Market values use the {snapshot.market_timestamp.date().isoformat()} close and "
                f"{'trailing-four-quarter' if ttm_facts else 'latest annual'} SEC facts."
            ),
            ratios=ratios,
        )

    @staticmethod
    def _valuation_pending_group() -> FundamentalRatioGroup:
        return FundamentalRatioGroup(
            title="Valuation",
            score=0,
            insight="P/E, EV/EBITDA, Price/Sales, and market-based valuation require the next market-price integration.",
            ratios=[
                FundamentalRatio(
                    code=code,
                    label=label,
                    value=None,
                    formatted_value="Price data required",
                    status="neutral",
                    formula=formula,
                    history=[],
                )
                for code, label, formula in (
                    ("pe_ratio", "P/E Ratio", "market_price / diluted_EPS_TTM"),
                    ("ev_to_ebitda", "EV/EBITDA", "enterprise_value / EBITDA_TTM"),
                    ("price_to_sales", "Price/Sales", "market_cap / revenue_TTM"),
                )
            ],
        )

    @staticmethod
    def _valuation_status(code: str, value: Decimal | None) -> str:
        if value is None or value <= 0:
            return "neutral"
        good_threshold, bad_threshold = {
            "pe_ratio": (Decimal("20"), Decimal("35")),
            "ev_to_ebitda": (Decimal("12"), Decimal("20")),
            "price_to_sales": (Decimal("3"), Decimal("8")),
        }[code]
        if value <= good_threshold:
            return "good"
        if value >= bad_threshold:
            return "bad"
        return "neutral"

    def _metric_history(
        self,
        years: list[int],
        facts: dict[int, dict[str, Decimal]],
    ) -> list[FinancialMetricHistory]:
        metrics = (
            ("Revenue", "revenue"),
            ("EBITDA", "ebitda"),
            ("Net Income", "net_income"),
            ("Free Cash Flow", "free_cash_flow"),
        )
        return [
            FinancialMetricHistory(
                metric=label,
                data=[
                    MetricHistoryPoint(
                        period=f"FY {year}",
                        value=float(facts[year][code] / Decimal("1000000000")),
                        formatted_value=self._format_financial(facts[year][code], "USD"),
                    )
                    for year in years
                    if code in facts[year]
                ],
            )
            for label, code in metrics
            if any(code in facts[year] for year in years)
        ]

    @staticmethod
    def _divide(numerator: Decimal | None, denominator: Decimal | None) -> Decimal | None:
        if numerator is None or denominator is None or denominator == 0:
            return None
        return numerator / denominator

    @staticmethod
    def _positive(value: Decimal | None) -> Decimal | None:
        return value if value is not None and value > 0 else None

    @staticmethod
    def _average_positive(first: Decimal | None, second: Decimal | None) -> Decimal | None:
        if first is None or second is None or first <= 0 or second <= 0:
            return None
        return (first + second) / Decimal(2)

    @staticmethod
    def _growth(current: Decimal | None, prior: Decimal | None) -> Decimal | None:
        if current is None or prior is None or prior <= 0:
            return None
        return current / prior - Decimal(1)

    @staticmethod
    def _cagr(current: Decimal | None, prior: Decimal | None, years: int) -> Decimal | None:
        if current is None or prior is None or current <= 0 or prior <= 0:
            return None
        return Decimal(str((float(current / prior) ** (1 / years)) - 1))

    @staticmethod
    def _as_float(value: Decimal | None) -> float | None:
        return float(value) if value is not None else None

    @staticmethod
    def _format_financial(value: Decimal | None, unit: str) -> str:
        if value is None:
            return "N/A"
        sign = "-" if value < 0 else ""
        absolute = abs(value)
        if unit == "USD/shares":
            return f"{sign}${absolute:,.2f}"
        if absolute >= Decimal("1000000000"):
            return f"{sign}${absolute / Decimal('1000000000'):,.1f}B"
        if absolute >= Decimal("1000000"):
            return f"{sign}${absolute / Decimal('1000000'):,.1f}M"
        return f"{sign}${absolute:,.0f}"

    @staticmethod
    def _format_ratio(code: str, value: Decimal | None) -> str:
        if value is None:
            return "N/A"
        if code in {
            "gross_margin",
            "operating_margin",
            "net_margin",
            "roe",
            "roic",
            "revenue_growth",
            "revenue_3y_cagr",
            "eps_growth",
            "eps_3y_cagr",
            "fcf_growth",
        }:
            return f"{value * 100:.1f}%"
        return f"{value:.2f}x"

    @staticmethod
    def _status(code: str, value: Decimal | None) -> str:
        if value is None:
            return "neutral"
        percent_thresholds = {
            "gross_margin": (Decimal("0.4"), Decimal("0.2")),
            "operating_margin": (Decimal("0.2"), Decimal("0.1")),
            "net_margin": (Decimal("0.15"), Decimal("0.05")),
            "roe": (Decimal("0.2"), Decimal("0.1")),
            "roic": (Decimal("0.15"), Decimal("0.08")),
            "revenue_growth": (Decimal("0.1"), Decimal(0)),
            "revenue_3y_cagr": (Decimal("0.1"), Decimal(0)),
            "eps_growth": (Decimal("0.1"), Decimal(0)),
            "eps_3y_cagr": (Decimal("0.1"), Decimal(0)),
            "fcf_growth": (Decimal("0.1"), Decimal(0)),
        }
        if code in percent_thresholds:
            good, neutral = percent_thresholds[code]
            return "good" if value >= good else "neutral" if value >= neutral else "bad"
        if code == "debt_to_equity":
            return "good" if value < 1 else "neutral" if value < 2 else "bad"
        if code == "net_debt_to_ebitda":
            return "good" if value < 2 else "neutral" if value < 4 else "bad"
        if code == "interest_coverage":
            return "good" if value >= 5 else "neutral" if value >= 2 else "bad"
        if code == "current_ratio":
            return "good" if 1 <= value <= 3 else "neutral" if value >= Decimal("0.75") else "bad"
        if code == "asset_turnover":
            return "good" if value >= 1 else "neutral" if value >= Decimal("0.5") else "bad"
        if code == "inventory_turnover":
            return "good" if value >= 10 else "neutral" if value >= 4 else "bad"
        return "neutral"
