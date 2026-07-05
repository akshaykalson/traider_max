from datetime import date, datetime

from pydantic import BaseModel, Field


class StockProfile(BaseModel):
    symbol: str
    name: str
    price: float
    change: float
    change_percent: float = Field(alias="changePercent")
    description: str
    market_cap: str = Field(alias="marketCap")
    pe_ratio: str = Field(alias="peRatio")
    volume: str
    high_52_week: str = Field(alias="high52Week")
    low_52_week: str = Field(alias="low52Week")
    sector: str
    exchange: str = ""
    market_data_status: str = Field(default="saved", alias="marketDataStatus")
    filing_status: str = Field(default="unknown", alias="filingStatus")
    filing_count: int = Field(default=0, alias="filingCount")
    filing_error: str | None = Field(default=None, alias="filingError")
    ingestion_stage: str = Field(default="ready", alias="ingestionStage")

    model_config = {
        "populate_by_name": True,
    }


class BriefingResponse(BaseModel):
    briefing: str


class SecuritySearchResult(BaseModel):
    cik: str
    symbol: str
    name: str
    exchange: str | None
    in_watchlist: bool
    filing_status: str | None = None


class WatchlistAddRequest(BaseModel):
    symbol: str = Field(min_length=1, max_length=16)


class WatchlistRemoveResponse(BaseModel):
    removed_symbol: str


class FinancialPeriod(BaseModel):
    fiscal_year: int
    period_end: date
    label: str


class FinancialValue(BaseModel):
    fiscal_year: int
    value: float | None
    formatted_value: str


class StatementSeries(BaseModel):
    code: str
    label: str
    unit: str
    values: list[FinancialValue]


class FilingSummary(BaseModel):
    accession_number: str
    form: str
    fiscal_year: int
    fiscal_period: str | None = None
    filed_at: date
    period_end: date
    source_url: str
    cached_url: str | None
    content_sha256: str | None
    content_bytes: int | None
    parse_coverage: float | None = None
    parsed_sections: int | None = None


class QuarterlyFinancialPeriod(BaseModel):
    key: str
    fiscal_year: int
    fiscal_period: str
    period_start: date | None
    period_end: date
    label: str


class QuarterlyFinancialValue(BaseModel):
    period_key: str
    value: float | None
    formatted_value: str


class QuarterlyStatementSeries(BaseModel):
    code: str
    label: str
    unit: str
    values: list[QuarterlyFinancialValue]


class TtmFinancialValue(BaseModel):
    code: str
    label: str
    unit: str
    value: float | None
    formatted_value: str


class RatioValue(BaseModel):
    fiscal_year: int
    value: float | None
    formatted_value: str


class FundamentalRatio(BaseModel):
    code: str
    label: str
    value: float | None
    formatted_value: str
    status: str
    formula: str
    history: list[RatioValue]


class FundamentalRatioGroup(BaseModel):
    title: str
    score: float
    insight: str
    ratios: list[FundamentalRatio]


class MetricHistoryPoint(BaseModel):
    period: str
    value: float
    formatted_value: str


class FinancialMetricHistory(BaseModel):
    metric: str
    data: list[MetricHistoryPoint]


class FinancialsResponse(BaseModel):
    symbol: str
    company_name: str
    cik: str
    currency: str
    filing_count: int
    generated_at: datetime
    methodology: str
    periods: list[FinancialPeriod]
    filings: list[FilingSummary]
    statements: dict[str, list[StatementSeries]]
    ratio_groups: dict[str, FundamentalRatioGroup]
    metric_history: list[FinancialMetricHistory]
    quarterly_periods: list[QuarterlyFinancialPeriod] = Field(default_factory=list)
    quarterly_statements: dict[str, list[QuarterlyStatementSeries]] = Field(default_factory=dict)
    ttm_values: list[TtmFinancialValue] = Field(default_factory=list)


class CompanyNewsItem(BaseModel):
    kind: str
    title: str
    url: str
    source_domain: str | None
    published_at: datetime
    image_url: str | None
    language: str | None
    source_country: str | None
    provider: str


class CompanyNewsResponse(BaseModel):
    symbol: str
    items: list[CompanyNewsItem]
    generated_at: datetime


class AnalysisCitation(BaseModel):
    citation_id: str
    accession_number: str
    form: str
    fiscal_year: int
    section_code: str
    section_title: str
    excerpt: str
    source_url: str


class AnalysisNarrative(BaseModel):
    summary: str
    green_flags: list[str]
    red_flags: list[str]
    market_pulse: str
    citation_ids: list[str] = Field(default_factory=list)


class AnalysisMetric(BaseModel):
    code: str
    label: str
    value: float | None
    formatted_value: str
    status: str
    formula: str


class AnalysisMetricGroup(BaseModel):
    title: str
    score: float
    insight: str
    metrics: list[AnalysisMetric]


class AnalysisStatementSeries(BaseModel):
    code: str
    label: str
    unit: str
    values: dict[str, str]


class AnalysisRatioSeries(BaseModel):
    code: str
    label: str
    current: str
    status: str
    formula: str
    history: dict[str, str] = Field(default_factory=dict)


class AnalysisRatioGroupContext(BaseModel):
    title: str
    score: float
    ratios: list[AnalysisRatioSeries]


class FinancialAnalysisContext(BaseModel):
    status: str
    source_scope: str
    company_name: str | None = None
    currency: str | None = None
    periods: list[str] = Field(default_factory=list)
    statements: dict[str, list[AnalysisStatementSeries]] = Field(default_factory=dict)
    quarterly_periods: list[str] = Field(default_factory=list)
    quarterly_statements: dict[str, list[AnalysisStatementSeries]] = Field(default_factory=dict)
    ttm_values: dict[str, str] = Field(default_factory=dict)
    ratio_groups: dict[str, AnalysisRatioGroupContext] = Field(default_factory=dict)
    green_flag_candidates: list[str] = Field(default_factory=list)
    red_flag_candidates: list[str] = Field(default_factory=list)


class TechnicalAnalysisContext(BaseModel):
    status: str
    summary: str
    groups: dict[str, AnalysisMetricGroup] = Field(default_factory=dict)


class AnalysisFilingEvidence(BaseModel):
    citation_id: str
    fiscal_year: int
    section: str
    content: str


class StockAnalysisInput(BaseModel):
    schema_version: str = "stock-analysis-input-v2"
    symbol: str
    financials: FinancialAnalysisContext
    technicals: TechnicalAnalysisContext
    filing_evidence: list[AnalysisFilingEvidence]


class PriceHistoryPoint(BaseModel):
    date: date
    close: float


class StockAnalysisResponse(BaseModel):
    symbol: str
    status: str
    model: str
    generated_at: datetime
    methodology: str
    report: AnalysisNarrative
    citations: list[AnalysisCitation]
    technical_groups: dict[str, AnalysisMetricGroup]
    price_history: list[PriceHistoryPoint]
    tool_trace: list[dict[str, object]]


class StockQuestionRequest(BaseModel):
    question: str = Field(min_length=3, max_length=1000)


class StockQuestionResponse(BaseModel):
    symbol: str
    answer: str
    model: str
    citations: list[AnalysisCitation]
    tool_trace: list[dict[str, object]]
