export interface ApiStockProfile {
    symbol: string;
    name: string;
    price: number;
    change: number;
    changePercent: number;
    description: string;
    marketCap: string;
    peRatio: string;
    volume: string;
    high52Week: string;
    low52Week: string;
    sector: string;
    exchange: string;
    marketDataStatus: "saved" | "pending" | "eod";
    filingStatus: "unknown" | "pending" | "importing" | "ready" | "unavailable" | "failed";
    filingCount: number;
    filingError: string | null;
    ingestionStage: string;
}

export interface SecuritySearchResult {
    cik: string;
    symbol: string;
    name: string;
    exchange: string | null;
    in_watchlist: boolean;
    filing_status: string | null;
}

interface BriefingResponse {
    briefing: string;
}

export interface SecFinancialPeriod {
    fiscal_year: number;
    fiscal_period: string | null;
    period_end: string;
    label: string;
}

export interface SecFinancialValue {
    fiscal_year: number;
    value: number | null;
    formatted_value: string;
}

export interface SecStatementSeries {
    code: string;
    label: string;
    unit: string;
    values: SecFinancialValue[];
}

export interface SecFiling {
    accession_number: string;
    form: string;
    fiscal_year: number;
    filed_at: string;
    period_end: string;
    source_url: string;
    cached_url: string | null;
    content_sha256: string | null;
    content_bytes: number | null;
    parse_coverage: number | null;
    parsed_sections: number | null;
}

export interface SecQuarterlyPeriod {
    key: string;
    fiscal_year: number;
    fiscal_period: string;
    period_start: string | null;
    period_end: string;
    label: string;
}

export interface SecQuarterlyValue {
    period_key: string;
    value: number | null;
    formatted_value: string;
}

export interface SecQuarterlyStatementSeries {
    code: string;
    label: string;
    unit: string;
    values: SecQuarterlyValue[];
}

export interface SecTtmValue {
    code: string;
    label: string;
    unit: string;
    value: number | null;
    formatted_value: string;
}

export interface SecRatioValue {
    fiscal_year: number;
    value: number | null;
    formatted_value: string;
}

export interface SecFundamentalRatio {
    code: string;
    label: string;
    value: number | null;
    formatted_value: string;
    status: "good" | "bad" | "neutral";
    formula: string;
    history: SecRatioValue[];
}

export interface SecRatioGroup {
    title: string;
    score: number;
    insight: string;
    ratios: SecFundamentalRatio[];
}

export interface SecMetricHistory {
    metric: string;
    data: Array<{
        period: string;
        value: number;
        formatted_value: string;
    }>;
}

export interface SecFinancials {
    symbol: string;
    company_name: string;
    cik: string;
    currency: string;
    filing_count: number;
    generated_at: string;
    methodology: string;
    periods: SecFinancialPeriod[];
    filings: SecFiling[];
    statements: Record<string, SecStatementSeries[]>;
    ratio_groups: Record<string, SecRatioGroup>;
    metric_history: SecMetricHistory[];
    quarterly_periods: SecQuarterlyPeriod[];
    quarterly_statements: Record<string, SecQuarterlyStatementSeries[]>;
    ttm_values: SecTtmValue[];
}

export interface CompanyNewsItem {
    kind: "news" | "sec_event";
    title: string;
    url: string;
    source_domain: string | null;
    published_at: string;
    image_url: string | null;
    language: string | null;
    source_country: string | null;
    provider: string;
}

export interface CompanyNewsResponse {
    symbol: string;
    items: CompanyNewsItem[];
    generated_at: string;
}

export interface StockAnalysisCitation {
    citation_id: string;
    accession_number: string;
    form: string;
    fiscal_year: number;
    section_code: string;
    section_title: string;
    excerpt: string;
    source_url: string;
}

export interface StockAnalysisMetric {
    code: string;
    label: string;
    value: number | null;
    formatted_value: string;
    status: "good" | "bad" | "neutral";
    formula: string;
}

export interface StockAnalysisMetricGroup {
    title: string;
    score: number;
    insight: string;
    metrics: StockAnalysisMetric[];
}

export interface StockAnalysis {
    symbol: string;
    status: "ready" | "fallback" | "failed";
    model: string;
    generated_at: string;
    methodology: string;
    report: {
        summary: string;
        green_flags: string[];
        red_flags: string[];
        market_pulse: string;
        citation_ids: string[];
    };
    citations: StockAnalysisCitation[];
    technical_groups: Record<string, StockAnalysisMetricGroup>;
    price_history: Array<{ date: string; close: number }>;
    tool_trace: Array<Record<string, unknown>>;
}

export interface StockQuestionAnswer {
    symbol: string;
    answer: string;
    model: string;
    citations: StockAnalysisCitation[];
    tool_trace: Array<Record<string, unknown>>;
}

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:3001").replace(/\/$/, "");

export class ApiRequestError extends Error {
    constructor(
        message: string,
        public readonly status: number,
    ) {
        super(message);
        this.name = "ApiRequestError";
    }
}

async function requestJson<T>(
    path: string,
    signal?: AbortSignal,
    init?: RequestInit,
): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal,
        ...init,
        ...(init?.body
            ? { headers: { Accept: "application/json", "Content-Type": "application/json", ...init.headers } }
            : {}),
    });

    if (!response.ok) {
        let detail = `API request failed with status ${response.status}`;

        try {
            const payload = (await response.json()) as { detail?: string };
            if (payload.detail) detail = payload.detail;
        } catch {
            // Preserve the status-based message when the response is not JSON.
        }

        throw new ApiRequestError(detail, response.status);
    }

    return response.json() as Promise<T>;
}

export function getStocks(signal?: AbortSignal): Promise<ApiStockProfile[]> {
    return requestJson<ApiStockProfile[]>("/stock", signal);
}

export function searchSecurities(query: string, signal?: AbortSignal): Promise<SecuritySearchResult[]> {
    return requestJson<SecuritySearchResult[]>(
        `/securities/search?q=${encodeURIComponent(query)}&limit=12`,
        signal,
    );
}

export function addWatchlistStock(symbol: string, signal?: AbortSignal): Promise<ApiStockProfile> {
    return requestJson<ApiStockProfile>("/watchlist", signal, {
        method: "POST",
        body: JSON.stringify({ symbol }),
    });
}

export function removeWatchlistStock(symbol: string, signal?: AbortSignal): Promise<void> {
    return requestJson<{ removed_symbol: string }>(
        `/watchlist/${encodeURIComponent(symbol)}`,
        signal,
        { method: "DELETE" },
    ).then(() => undefined);
}

export async function getStockBriefing(symbol: string, signal?: AbortSignal): Promise<string> {
    const response = await requestJson<BriefingResponse>(
        `/stock/${encodeURIComponent(symbol)}/briefing`,
        signal,
    );
    return response.briefing;
}

export function getStockFinancials(symbol: string, signal?: AbortSignal): Promise<SecFinancials> {
    return requestJson<SecFinancials>(
        `/stock/${encodeURIComponent(symbol)}/financials`,
        signal,
    );
}

export function getStockAnalysis(symbol: string, signal?: AbortSignal): Promise<StockAnalysis> {
    return requestJson<StockAnalysis>(
        `/stock/${encodeURIComponent(symbol)}/analysis`,
        signal,
    );
}

export function getStockNews(symbol: string, signal?: AbortSignal): Promise<CompanyNewsResponse> {
    return requestJson<CompanyNewsResponse>(
        `/stock/${encodeURIComponent(symbol)}/news`,
        signal,
    );
}

export function askStockQuestion(
    symbol: string,
    question: string,
    signal?: AbortSignal,
): Promise<StockQuestionAnswer> {
    return requestJson<StockQuestionAnswer>(
        `/stock/${encodeURIComponent(symbol)}/ask`,
        signal,
        { method: "POST", body: JSON.stringify({ question }) },
    );
}

export function getApiAssetUrl(path: string): string {
    if (/^https?:\/\//.test(path)) return path;
    return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function getApiErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    return "The backend request failed unexpectedly.";
}
