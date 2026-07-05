from datetime import date, datetime, timezone
from decimal import Decimal

from app.database import SessionLocal, init_database
from app.database_models import CompanyRecord, FilingRecord, FinancialFactRecord
from app.services.analysis_service import _build_financial_analysis_context
from app.services.financial_service import FinancialService


def test_five_annual_filings_drive_statements_and_ratios() -> None:
    init_database()
    with SessionLocal() as session:
        company = CompanyRecord(
            cik="0000000001",
            symbol="DEMO",
            legal_name="Demo Corporation",
            exchange="NASDAQ",
            sic="7372",
            sic_description="Software",
            updated_at=datetime.now(timezone.utc),
        )
        session.add(company)
        session.flush()

        for index, year in enumerate(range(2021, 2026)):
            scale = Decimal("1.1") ** index
            filing = FilingRecord(
                company_id=company.id,
                accession_number=f"0000000001-{year}-000001",
                form="10-K",
                fiscal_year=year,
                filed_at=date(year + 1, 2, 1),
                period_end=date(year, 12, 31),
                primary_document=f"demo-{year}.htm",
                source_url=f"https://www.sec.gov/demo-{year}.htm",
                local_path=f"filings/DEMO/{year}/demo.htm",
                retrieved_at=datetime.now(timezone.utc),
            )
            session.add(filing)
            session.flush()

            values = {
                "revenue": Decimal("100000000000") * scale,
                "cost_of_revenue": Decimal("50000000000") * scale,
                "gross_profit": Decimal("50000000000") * scale,
                "operating_income": Decimal("30000000000") * scale,
                "pretax_income": Decimal("29000000000") * scale,
                "income_tax": Decimal("5800000000") * scale,
                "net_income": Decimal("23200000000") * scale,
                "diluted_eps": Decimal("5") * scale,
                "equity": Decimal("80000000000") * scale,
                "total_assets": Decimal("160000000000") * scale,
                "inventory": Decimal("5000000000") * scale,
                "invested_capital": Decimal("100000000000") * scale,
                "total_debt": Decimal("30000000000") * scale,
                "cash": Decimal("20000000000") * scale,
                "ebitda": Decimal("35000000000") * scale,
                "interest_expense": Decimal("1000000000") * scale,
                "current_assets": Decimal("60000000000") * scale,
                "current_liabilities": Decimal("40000000000") * scale,
                "free_cash_flow": Decimal("25000000000") * scale,
            }
            for code, value in values.items():
                session.add(
                    FinancialFactRecord(
                        filing_id=filing.id,
                        canonical_concept=code,
                        statement_type="income",
                        label=code,
                        source_concept=f"Demo{code}",
                        unit="USD",
                        value=value,
                        period_end=filing.period_end,
                        derived=False,
                    )
                )
        session.commit()

        response = FinancialService(session).get_financials("demo")

    assert response is not None
    assert response.filing_count == 5
    assert [period.fiscal_year for period in response.periods] == [2021, 2022, 2023, 2024, 2025]
    assert response.statements["income"][0].values[-1].formatted_value == "$146.4B"

    growth = response.ratio_groups["growth"]
    revenue_cagr = next(ratio for ratio in growth.ratios if ratio.code == "revenue_3y_cagr")
    assert revenue_cagr.formatted_value == "10.0%"

    valuation = response.ratio_groups["valuation"]
    assert valuation.score == 0
    assert all(ratio.formatted_value == "Price data required" for ratio in valuation.ratios)

    analysis_context = _build_financial_analysis_context(response)
    assert analysis_context.periods == ["FY 2022", "FY 2023", "FY 2024", "FY 2025"]
    revenue = next(
        series for series in analysis_context.statements["income"] if series.code == "revenue"
    )
    assert list(revenue.values) == ["FY 2022", "FY 2023", "FY 2024", "FY 2025"]
    assert revenue.values["FY 2025"] == "$146.4B"
    revenue_growth = next(
        ratio
        for ratio in analysis_context.ratio_groups["growth"].ratios
        if ratio.code == "revenue_growth"
    )
    assert list(revenue_growth.history) == ["FY 2022", "FY 2023", "FY 2024", "FY 2025"]
    assert analysis_context.source_scope.startswith("Most recent 4 annual fiscal periods")
