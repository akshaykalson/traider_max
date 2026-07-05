import hashlib
import json
import uuid
from datetime import datetime, timezone
from typing import TypedDict

from langgraph.graph import END, START, StateGraph
from ollama import Client
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.config import Settings
from app.database_models import (
    AnalysisRunRecord,
    CompanyRecord,
    DerivedMetricRecord,
    FilingRecord,
    MarketBarRecord,
    MarketSnapshotRecord,
    SecSecurityRecord,
)
from app.models import (
    AnalysisFilingEvidence,
    AnalysisCitation,
    AnalysisMetric,
    AnalysisMetricGroup,
    AnalysisNarrative,
    AnalysisRatioGroupContext,
    AnalysisRatioSeries,
    AnalysisStatementSeries,
    FinancialAnalysisContext,
    FinancialsResponse,
    PriceHistoryPoint,
    StockAnalysisInput,
    StockAnalysisResponse,
    StockQuestionResponse,
    TechnicalAnalysisContext,
)
from app.services.filing_chunk_service import FilingChunkService, RetrievedChunk
from app.services.financial_service import FinancialService
from app.services.news_service import NewsService


PROMPT_VERSION = "stock-analysis-v2"
ANALYSIS_WINDOW_YEARS = 4
ANALYSIS_STATEMENT_CODES = {
    "revenue", "gross_profit", "operating_income", "net_income", "diluted_eps",
    "cash", "total_assets", "total_liabilities", "total_debt", "equity",
    "operating_cash_flow", "capital_expenditure", "free_cash_flow",
}
METRIC_LABELS = {
    "sma_50": "50-Day SMA",
    "sma_200": "200-Day SMA",
    "price_vs_sma_50": "Price vs 50-Day SMA",
    "price_vs_sma_200": "Price vs 200-Day SMA",
    "macd": "MACD",
    "rsi_14": "RSI (14)",
    "return_20d": "20-Day Return",
    "volatility_20d": "20-Day Volatility",
    "max_drawdown_1y": "One-Year Max Drawdown",
}
GROUP_TITLES = {"trend": "Trend", "momentum": "Momentum", "risk": "Risk Profile"}


class AnalysisState(TypedDict, total=False):
    symbol: str
    financial_context: dict[str, object]
    technical_context: dict[str, object]
    retrieved_chunks: list[RetrievedChunk]
    report: AnalysisNarrative
    status: str
    tool_trace: list[dict[str, object]]


class AnalysisService:
    def __init__(self, session: Session, settings: Settings) -> None:
        self._session = session
        self._settings = settings
        self._chunks = FilingChunkService(session, settings)
        self._ollama = Client(host=settings.ollama_base_url)

    def get_analysis(self, symbol: str, force: bool = False) -> StockAnalysisResponse | None:
        normalized = symbol.upper()
        security = self._session.scalar(
            select(SecSecurityRecord).where(SecSecurityRecord.symbol == normalized)
        )
        if security is None:
            return None
        fingerprint = self._fingerprint(security)
        if not force:
            cached = self._session.scalar(
                select(AnalysisRunRecord)
                .where(
                    AnalysisRunRecord.security_id == security.id,
                    AnalysisRunRecord.data_fingerprint == fingerprint,
                    AnalysisRunRecord.prompt_version == PROMPT_VERSION,
                    AnalysisRunRecord.status.in_(("ready", "fallback")),
                )
                .order_by(AnalysisRunRecord.completed_at.desc())
                .limit(1)
            )
            if cached and cached.report:
                return self._response(security, cached)

        run = AnalysisRunRecord(
            id=str(uuid.uuid4()),
            security_id=security.id,
            status="running",
            model=self._settings.ollama_model,
            prompt_version=PROMPT_VERSION,
            data_fingerprint=fingerprint,
            report=None,
            tool_trace=[],
            error=None,
            created_at=datetime.now(timezone.utc),
            completed_at=None,
        )
        self._session.add(run)
        self._session.commit()
        try:
            state = self._build_graph().invoke({"symbol": normalized, "tool_trace": []})
            citations = [_citation(chunk).model_dump(mode="json") for chunk in state.get("retrieved_chunks", [])]
            report = state["report"]
            run.report = {
                "narrative": report.model_dump(mode="json"),
                "citations": citations,
            }
            run.tool_trace = state.get("tool_trace", [])
            run.status = state.get("status", "ready")
            run.completed_at = datetime.now(timezone.utc)
        except Exception as error:
            run.status = "failed"
            run.error = str(error)
            run.completed_at = datetime.now(timezone.utc)
            self._session.commit()
            raise
        self._session.commit()
        return self._response(security, run)

    def ask(self, symbol: str, question: str) -> StockQuestionResponse | None:
        normalized = symbol.upper()
        security = self._session.scalar(
            select(SecSecurityRecord).where(SecSecurityRecord.symbol == normalized)
        )
        if security is None:
            return None
        tools = [
            {
                "type": "function",
                "function": {
                    "name": "get_financial_metrics",
                    "description": "Get normalized SEC financial metrics and deterministic ratios for the selected company.",
                    "parameters": {"type": "object", "properties": {}},
                },
            },
            {
                "type": "function",
                "function": {
                    "name": "get_company_news",
                    "description": "Get recent company-news metadata and authoritative SEC 8-K event links.",
                    "parameters": {"type": "object", "properties": {}},
                },
            },
            {
                "type": "function",
                "function": {
                    "name": "get_technical_indicators",
                    "description": "Get deterministic price-based technical indicators for the selected company.",
                    "parameters": {"type": "object", "properties": {}},
                },
            },
            {
                "type": "function",
                "function": {
                    "name": "search_sec_filings",
                    "description": "Search embedded SEC filing sections for narrative evidence.",
                    "parameters": {
                        "type": "object",
                        "required": ["query"],
                        "properties": {"query": {"type": "string"}},
                    },
                },
            },
        ]
        messages: list[dict[str, object]] = [
            {
                "role": "system",
                "content": (
                    f"You are Eos, a grounded financial research assistant for {normalized}. "
                    "Use tools for every factual claim. Never estimate missing numbers. "
                    "Cite filing evidence using the citation_id returned by search_sec_filings."
                ),
            },
            {"role": "user", "content": question},
        ]
        trace: list[dict[str, object]] = []
        citations: dict[str, AnalysisCitation] = {}
        for _ in range(4):
            response = self._ollama.chat(
                model=self._settings.ollama_model,
                messages=messages,
                tools=tools,
                think=False,
                options={"temperature": 0, "num_ctx": 8192, "num_predict": 512},
            )
            messages.append(response.message.model_dump(exclude_none=True))
            if not response.message.tool_calls:
                return StockQuestionResponse(
                    symbol=normalized,
                    answer=response.message.content or "No grounded answer was produced.",
                    model=self._settings.ollama_model,
                    citations=list(citations.values()),
                    tool_trace=trace,
                )
            for call in response.message.tool_calls:
                name = call.function.name
                arguments = call.function.arguments or {}
                result, used_chunks = self._execute_tool(normalized, name, arguments)
                for chunk in used_chunks:
                    citation = _citation(chunk)
                    citations[citation.citation_id] = citation
                trace.append({"tool": name, "arguments": arguments})
                messages.append({"role": "tool", "tool_name": name, "content": json.dumps(result)})
        return StockQuestionResponse(
            symbol=normalized,
            answer="The local tool-calling loop reached its safety limit before producing a final answer.",
            model=self._settings.ollama_model,
            citations=list(citations.values()),
            tool_trace=trace,
        )

    def _build_graph(self):
        graph = StateGraph(AnalysisState)
        graph.add_node("financial_tools", self._financial_node)
        graph.add_node("technical_tools", self._technical_node)
        graph.add_node("retrieve_filings", self._retrieval_node)
        graph.add_node("synthesize", self._synthesis_node)
        graph.add_edge(START, "financial_tools")
        graph.add_edge("financial_tools", "technical_tools")
        graph.add_edge("technical_tools", "retrieve_filings")
        graph.add_edge("retrieve_filings", "synthesize")
        graph.add_edge("synthesize", END)
        return graph.compile()

    def _financial_node(self, state: AnalysisState) -> AnalysisState:
        result = self._financial_context(state["symbol"])
        return {
            "financial_context": result,
            "tool_trace": [*state.get("tool_trace", []), {"tool": "get_financial_metrics", "arguments": {}}],
        }

    def _technical_node(self, state: AnalysisState) -> AnalysisState:
        result = self._technical_context(state["symbol"])
        return {
            "technical_context": result,
            "tool_trace": [*state.get("tool_trace", []), {"tool": "get_technical_indicators", "arguments": {}}],
        }

    def _retrieval_node(self, state: AnalysisState) -> AnalysisState:
        query = "business strategy competitive advantages risk factors revenue growth margins liquidity management outlook"
        chunks = self._chunks.search(state["symbol"], query, self._settings.rag_top_k)
        return {
            "retrieved_chunks": chunks,
            "tool_trace": [
                *state.get("tool_trace", []),
                {"tool": "search_sec_filings", "arguments": {"query": query, "top_k": self._settings.rag_top_k}},
            ],
        }

    def _synthesis_node(self, state: AnalysisState) -> AnalysisState:
        chunks = state.get("retrieved_chunks", [])
        financial_status = state.get("financial_context", {}).get("status")
        technical_status = state.get("technical_context", {}).get("status")
        if financial_status != "ready" and technical_status != "ready" and not chunks:
            return {"report": self._fallback_report(state), "status": "fallback"}
        evidence = [
            AnalysisFilingEvidence(
                citation_id=chunk.citation_id,
                fiscal_year=chunk.fiscal_year,
                section=chunk.section_title,
                content=chunk.content[:600],
            )
            for chunk in chunks[:4]
        ]
        analysis_input = StockAnalysisInput(
            symbol=state["symbol"],
            financials=FinancialAnalysisContext.model_validate(state.get("financial_context", {})),
            technicals=TechnicalAnalysisContext.model_validate(state.get("technical_context", {})),
            filing_evidence=evidence,
        )
        prompt = (
            "Evaluate the company using only the validated analysis_input JSON below. "
            "Compare the four annual periods, latest four discrete quarters, TTM values, and ratio histories; emphasize direction, consistency, "
            "inflection points, profitability, cash generation, leverage, liquidity, and material valuation signals. "
            "Treat the deterministic good/bad statuses as candidates, not conclusions: select only the most material evidence. "
            "Use technical metrics only for market_pulse, not as substitutes for business fundamentals. "
            "Each green or red flag must be a concise standalone sentence that names the supporting metric, latest value, "
            "and multi-year direction when history exists. Never estimate a missing value. "
            "Do not provide investment advice or invent market/news context. "
            "Every filing-based narrative claim must reference an available citation_id in citation_ids. "
            "Return exactly one JSON object with only these keys: summary (string, maximum two sentences), "
            "green_flags (array of at most four strings), red_flags (array of at most four strings), "
            "market_pulse (string, maximum two sentences), and citation_ids (array of citation ID strings). "
            "Do not use Markdown fences and do not add a report wrapper.\n\n"
            + json.dumps(_compact_analysis_input(analysis_input), separators=(",", ":"))
        )
        try:
            response = self._ollama.chat(
                model=self._settings.ollama_model,
                messages=[
                    {
                        "role": "system",
                        "content": (
                            "You are Eos, a cautious financial-statement analyst. Your conclusions must be traceable to "
                            "the supplied deterministic metrics, four-year statements, and SEC excerpts. Separate business "
                            "fundamentals from market-price signals and output only schema-valid JSON."
                        ),
                    },
                    {"role": "user", "content": prompt},
                ],
                format=AnalysisNarrative.model_json_schema(),
                think=False,
                options={"temperature": 0, "num_ctx": 8192, "num_predict": 650},
            )
            report = _parse_analysis_narrative(response.message.content)
            allowed = {chunk.citation_id for chunk in chunks}
            report.citation_ids = [citation for citation in report.citation_ids if citation in allowed]
            return {"report": report, "status": "ready"}
        except Exception as error:
            return {
                "report": self._fallback_report(state),
                "status": "fallback",
                "tool_trace": [
                    *state.get("tool_trace", []),
                    {"tool": "generate_structured_report", "error": str(error)},
                ],
            }

    def _fallback_report(self, state: AnalysisState) -> AnalysisNarrative:
        financial = state.get("financial_context", {})
        technical = state.get("technical_context", {})
        chunks = state.get("retrieved_chunks", [])
        return AnalysisNarrative(
            summary=(
                f"{state['symbol']} has synchronized SEC fundamentals and deterministic ratio calculations. "
                f"The local model was unavailable, so this report is a factual data summary rather than generated commentary."
            ),
            green_flags=list(financial.get("green_flag_candidates", []))[:4],
            red_flags=list(financial.get("red_flag_candidates", []))[:4],
            market_pulse=(
                technical.get("summary", "Market-price indicators are not available yet.")
                if isinstance(technical, dict)
                else "Market-price indicators are not available yet."
            ),
            citation_ids=[chunk.citation_id for chunk in chunks[:3]],
        )

    def _execute_tool(
        self, symbol: str, name: str, arguments: dict[str, object]
    ) -> tuple[dict[str, object] | list[dict[str, object]], list[RetrievedChunk]]:
        if name == "get_financial_metrics":
            return self._financial_context(symbol), []
        if name == "get_technical_indicators":
            return self._technical_context(symbol), []
        if name == "get_company_news":
            news = NewsService(self._session, self._settings).get_news(symbol)
            return (news.model_dump(mode="json") if news is not None else {"items": []}), []
        if name == "search_sec_filings":
            chunks = self._chunks.search(symbol, str(arguments.get("query", "company outlook")))
            return [
                {
                    "citation_id": chunk.citation_id,
                    "section": chunk.section_title,
                    "fiscal_year": chunk.fiscal_year,
                    "content": chunk.content,
                }
                for chunk in chunks
            ], chunks
        return {"error": f"Unknown tool {name}"}, []

    def _financial_context(self, symbol: str) -> dict[str, object]:
        financials = FinancialService(self._session).get_financials(symbol)
        if financials is None:
            return FinancialAnalysisContext(
                status="unavailable",
                source_scope="No normalized annual 10-K statements are available.",
            ).model_dump(mode="json")
        return _build_financial_analysis_context(financials).model_dump(mode="json")

    def _technical_context(self, symbol: str) -> dict[str, object]:
        security = self._session.scalar(
            select(SecSecurityRecord).where(SecSecurityRecord.symbol == symbol)
        )
        if security is None:
            return TechnicalAnalysisContext(
                status="unavailable",
                summary="Market-price indicators are unavailable.",
            ).model_dump(mode="json")
        groups = self._technical_groups(security.id)
        if not groups:
            return TechnicalAnalysisContext(
                status="unavailable",
                summary="Market-price indicators are unavailable.",
            ).model_dump(mode="json")
        values = {
            metric.code: metric.formatted_value
            for group in groups.values()
            for metric in group.metrics
        }
        return TechnicalAnalysisContext(
            status="ready",
            groups=groups,
            summary=(
                f"Latest deterministic indicators: RSI {values.get('rsi_14', 'N/A')}, "
                f"20-day return {values.get('return_20d', 'N/A')}, and "
                f"one-year max drawdown {values.get('max_drawdown_1y', 'N/A')}."
            ),
        ).model_dump(mode="json")

    def _technical_groups(self, security_id: int) -> dict[str, AnalysisMetricGroup]:
        latest_date = self._session.scalar(
            select(func.max(DerivedMetricRecord.as_of)).where(DerivedMetricRecord.security_id == security_id)
        )
        if latest_date is None:
            return {}
        records = self._session.scalars(
            select(DerivedMetricRecord).where(
                DerivedMetricRecord.security_id == security_id,
                DerivedMetricRecord.as_of == latest_date,
            )
        ).all()
        groups: dict[str, AnalysisMetricGroup] = {}
        for category, title in GROUP_TITLES.items():
            category_records = [record for record in records if record.category == category]
            metrics = [
                AnalysisMetric(
                    code=record.metric_code,
                    label=METRIC_LABELS.get(record.metric_code, record.metric_code.replace("_", " ").title()),
                    value=float(record.value) if record.value is not None else None,
                    formatted_value=record.formatted_value,
                    status=record.status,
                    formula=record.formula,
                )
                for record in category_records
            ]
            scores = [{"good": 9.0, "neutral": 6.0, "bad": 3.0}.get(metric.status, 6.0) for metric in metrics]
            groups[category] = AnalysisMetricGroup(
                title=title,
                score=round(sum(scores) / len(scores), 1) if scores else 0,
                insight=f"Calculated from daily adjusted market bars through {latest_date.isoformat()}.",
                metrics=metrics,
            )
        return groups

    def _price_history(self, security_id: int) -> list[PriceHistoryPoint]:
        bars = self._session.scalars(
            select(MarketBarRecord)
            .where(MarketBarRecord.security_id == security_id, MarketBarRecord.interval == "1day")
            .order_by(MarketBarRecord.timestamp.desc())
            .limit(252)
        ).all()
        return [
            PriceHistoryPoint(date=bar.timestamp.date(), close=float(bar.close))
            for bar in reversed(bars)
        ]

    def _fingerprint(self, security: SecSecurityRecord) -> str:
        company = self._session.scalar(select(CompanyRecord).where(CompanyRecord.cik == security.cik))
        latest_filing = (
            self._session.scalar(
                select(func.max(FilingRecord.retrieved_at)).where(FilingRecord.company_id == company.id)
            )
            if company is not None
            else None
        )
        market = self._session.scalar(
            select(MarketSnapshotRecord).where(MarketSnapshotRecord.security_id == security.id)
        )
        payload = f"{security.cik}|{latest_filing}|{market.market_timestamp if market else None}|{self._settings.ollama_model}"
        return hashlib.sha256(payload.encode("utf-8")).hexdigest()

    def _response(self, security: SecSecurityRecord, run: AnalysisRunRecord) -> StockAnalysisResponse:
        report_payload = run.report or {}
        return StockAnalysisResponse(
            symbol=security.symbol,
            status=run.status,
            model=run.model,
            generated_at=run.completed_at or run.created_at,
            methodology="Deterministic SQL/Python tools plus hybrid SEC filing retrieval and local structured synthesis.",
            report=AnalysisNarrative.model_validate(report_payload.get("narrative", {})),
            citations=[AnalysisCitation.model_validate(item) for item in report_payload.get("citations", [])],
            technical_groups=self._technical_groups(security.id),
            price_history=self._price_history(security.id),
            tool_trace=run.tool_trace,
        )


def _build_financial_analysis_context(
    financials: FinancialsResponse,
    window_years: int = ANALYSIS_WINDOW_YEARS,
) -> FinancialAnalysisContext:
    periods = financials.periods[-window_years:]
    selected_years = {period.fiscal_year for period in periods}
    statements = {}
    for statement_name, series_list in financials.statements.items():
        statements[statement_name] = [
            AnalysisStatementSeries(
                code=series.code,
                label=series.label,
                unit=series.unit,
                values={
                    f"FY {value.fiscal_year}": value.formatted_value
                    for value in series.values
                    if value.fiscal_year in selected_years
                },
            )
            for series in series_list
            if series.code in ANALYSIS_STATEMENT_CODES
        ]

    selected_quarters = financials.quarterly_periods[-4:]
    selected_quarter_keys = {period.key for period in selected_quarters}
    quarterly_statements = {
        statement_name: [
            AnalysisStatementSeries(
                code=series.code,
                label=series.label,
                unit=series.unit,
                values={
                    value.period_key: value.formatted_value
                    for value in series.values
                    if value.period_key in selected_quarter_keys
                },
            )
            for series in series_list
            if series.code in ANALYSIS_STATEMENT_CODES
        ]
        for statement_name, series_list in financials.quarterly_statements.items()
    }

    green_candidates: list[str] = []
    red_candidates: list[str] = []
    ratio_groups = {}
    for group_name, group in financials.ratio_groups.items():
        ratios: list[AnalysisRatioSeries] = []
        for ratio in group.ratios:
            ratios.append(
                AnalysisRatioSeries(
                    code=ratio.code,
                    label=ratio.label,
                    current=ratio.formatted_value,
                    status=ratio.status,
                    formula=ratio.formula,
                    history={
                        f"FY {value.fiscal_year}": value.formatted_value
                        for value in ratio.history
                        if value.fiscal_year in selected_years
                    },
                )
            )
            candidate = f"{ratio.label}: {ratio.formatted_value}"
            if ratio.status == "good":
                green_candidates.append(candidate)
            elif ratio.status == "bad":
                red_candidates.append(candidate)
        ratio_groups[group_name] = AnalysisRatioGroupContext(
            title=group.title,
            score=group.score,
            ratios=ratios,
        )

    return FinancialAnalysisContext(
        status="ready",
        source_scope=(
            f"Most recent {len(periods)} annual fiscal periods from normalized SEC 10-K facts; "
            "valuation combines the latest end-of-day market snapshot with the latest annual facts."
        ),
        company_name=financials.company_name,
        currency=financials.currency,
        periods=[period.label for period in periods],
        statements=statements,
        quarterly_periods=[period.label for period in selected_quarters],
        quarterly_statements=quarterly_statements,
        ttm_values={value.code: value.formatted_value for value in financials.ttm_values},
        ratio_groups=ratio_groups,
        green_flag_candidates=green_candidates,
        red_flag_candidates=red_candidates,
    )


def _compact_analysis_input(analysis_input: StockAnalysisInput) -> dict[str, object]:
    payload = analysis_input.model_dump(mode="json")
    financials = payload["financials"]
    financials.pop("green_flag_candidates", None)
    financials.pop("red_flag_candidates", None)
    for group in financials.get("ratio_groups", {}).values():
        for ratio in group.get("ratios", []):
            ratio.pop("formula", None)
    for group in payload["technicals"].get("groups", {}).values():
        group.pop("insight", None)
        for metric in group.get("metrics", []):
            metric.pop("formula", None)
            metric.pop("value", None)
    return payload


def _citation(chunk: RetrievedChunk) -> AnalysisCitation:
    return AnalysisCitation(
        citation_id=chunk.citation_id,
        accession_number=chunk.accession_number,
        form=chunk.form,
        fiscal_year=chunk.fiscal_year,
        section_code=chunk.section_code,
        section_title=chunk.section_title,
        excerpt=chunk.content[:500],
        source_url=chunk.source_url,
    )


def _parse_analysis_narrative(content: str) -> AnalysisNarrative:
    cleaned = content.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.removeprefix("```json").removeprefix("```").strip()
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3].strip()
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start < 0 or end < start:
        raise ValueError("Local model did not return a JSON object")
    payload = json.loads(cleaned[start : end + 1])
    if isinstance(payload.get("report"), dict):
        payload = payload["report"]

    citation_values = payload.get("citation_ids", payload.get("citations", []))
    citation_ids = [
        str(item.get("citation_id")) if isinstance(item, dict) else str(item)
        for item in citation_values
        if item
    ]
    normalized = {
        "summary": payload.get("summary") or payload.get("analysis_summary") or payload.get("analysis"),
        "green_flags": payload.get("green_flags") or payload.get("strengths") or payload.get("positive_factors") or [],
        "red_flags": payload.get("red_flags") or payload.get("risks") or payload.get("risk_factors") or [],
        "market_pulse": payload.get("market_pulse") or payload.get("market_outlook") or payload.get("technical_summary"),
        "citation_ids": citation_ids,
    }
    return AnalysisNarrative.model_validate(normalized)
