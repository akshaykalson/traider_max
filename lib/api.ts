import { STOCKS, MOCK_INSIGHTS, type StockProfile } from "./mockData";
import { createDemoWorkspace } from "./demo-workspace";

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
    marketDataStatus: "saved" | "pending" | "eod" | "live";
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


export const demoWorkspace = createDemoWorkspace(STOCKS);

export async function searchSecurities(query: string, signal?: AbortSignal): Promise<SecuritySearchResult[]> {
    signal?.throwIfAborted();
    return demoWorkspace.search(query);
}

export function getDemoAnalysis(stock: StockProfile): StockAnalysis {
    const insight = MOCK_INSIGHTS[stock.symbol];
    return {
        symbol: stock.symbol,
        status: "ready",
        model: "preset-demo",
        generated_at: "",
        methodology: "Illustrative sample data. No model or live market feed is running.",
        report: {
            summary: insight.intelligenceCore.analysis,
            green_flags: insight.intelligenceCore.greenFlags,
            red_flags: insight.intelligenceCore.redFlags,
            market_pulse: insight.marketPulse,
            citation_ids: [],
        },
        citations: [],
        technical_groups: {},
        price_history: [],
        tool_trace: [],
    };
}

export async function askStockQuestion(symbol: string, question: string, signal?: AbortSignal): Promise<StockQuestionAnswer> {
    signal?.throwIfAborted();
    const stock = STOCKS.find((item) => item.symbol === symbol.toUpperCase());
    if (!stock) throw new Error("Select one of the sample companies first.");
    const insight = MOCK_INSIGHTS[stock.symbol];
    const query = question.toLowerCase();
    let answer: string;
    if (/risk|weak|red flag|bear/.test(query)) {
        answer = insight.intelligenceCore.redFlags.join(" • ");
    } else if (/strength|green flag|bull|opportun/.test(query)) {
        answer = insight.intelligenceCore.greenFlags.join(" • ");
    } else if (/price|valuation|p\/e|market cap/.test(query)) {
        answer = `${stock.symbol}: sample price $${stock.price.toFixed(2)}, P/E ${stock.peRatio}, market cap ${stock.marketCap}. These figures are illustrative and are not current quotes.`;
    } else if (/summary|overview|business|company|what does/.test(query)) {
        answer = stock.description;
    } else if (/financial|revenue|income|cash flow/.test(query)) {
        answer = stock.incomeStatement.map((row) => `${row.label}: sample Q4 ${row.q4}`).join(" • ");
    } else {
        answer = "I can show preset information about this company's business, sample valuation, financials, strengths, or risks. Try “What are the risks?” Free-form AI conversations are available in the full local app.";
    }
    return { symbol: stock.symbol, answer: `Preset demo answer for ${stock.symbol}: ${answer}`, model: "preset-demo", citations: [], tool_trace: [] };
}

export function getApiErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : "Could not load the sample response.";
}
