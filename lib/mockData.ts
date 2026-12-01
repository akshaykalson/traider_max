
export interface FinancialRatio {
    label: string;
    value: string;
    status: "good" | "bad" | "neutral";
    category: "Performance" | "Growth" | "Turnover" | "Solvency";
}

export interface FinancialEntry {
    label: string;
    q1: string;
    q2: string;
    q3: string;
    q4: string;
}

export interface HistoricalDataPoint {
    period: string;
    value: number;
    formattedValue: string;
}

export interface MetricHistory {
    metric: string;
    data: HistoricalDataPoint[];
}

export interface EosScorecard {
    growth: number;
    performance: number;
    health: number;
    value: number;
    overall: number;
}

export interface RatioHistoryPoint {
    period: string;
    value: string;
}

export interface RatioItem {
    label: string;
    value: string;
    status: "good" | "bad" | "neutral";
    history?: RatioHistoryPoint[];
    commentary?: string;
}

export interface RatioGroup {
    title: string;
    ratios: RatioItem[];
    score: number;
    insight?: string;
}

export interface RatioDashboard {
    profitability: RatioGroup;
    growth: RatioGroup;
    financialHealth: RatioGroup;
    valuation: RatioGroup;
}

export interface TechnicalDashboard {
    trend: RatioGroup;
    momentum: RatioGroup;
    risk: RatioGroup;
}

export interface StockProfile {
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
    foundedYear: number;
    headquarters: string;
    employees: string;
    shortDescription: string;
    ratios: FinancialRatio[];
    redFlags: string[];
    incomeStatement: FinancialEntry[];
    balanceSheet: FinancialEntry[];
    cashFlowStatement: FinancialEntry[];
    scorecard: EosScorecard;
    valuations: ValuationModel[];
    metricHistory: MetricHistory[];
    ratioDashboard: RatioDashboard;
    technicalAnalysis: TechnicalDashboard;
    marketDataStatus?: "saved" | "pending" | "eod" | "live";
    filingStatus?: "unknown" | "pending" | "importing" | "ready" | "unavailable" | "failed";
    filingCount?: number;
    filingError?: string | null;
    ingestionStage?: string;
}

export interface ValuationModel {
    method: string;
    value: string;
    status: "Undervalued" | "Overvalued" | "Fair Value";
    description: string;
}

export interface NewsItem {
    id: string;
    title: string;
    source: string;
    time: string;
    summary: string;
    url: string;
}

export interface ChartDataPoint {
    date: string;
    price: number;
}

export const STOCKS: StockProfile[] = [
    {
        symbol: "AAPL",
        name: "Apple Inc.",
        price: 178.25,
        change: 2.45,
        changePercent: 1.39,
        description: "Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories worldwide. It also sells various related services. In addition, the company offers iPhone, a line of smartphones; Mac, a line of personal computers; iPad, a line of multi-purpose tablets; and wearables, home, and accessories comprising AirPods, Apple TV, Apple Watch, Beats products, and HomePod.",
        marketCap: "2.85T",
        peRatio: "29.40",
        volume: "52.3M",
        high52Week: "$199.62",
        low52Week: "$164.08",
        sector: "Technology",
        exchange: "NASDAQ",
        foundedYear: 1976,
        headquarters: "Cupertino, CA",
        employees: "161,000",
        shortDescription: "Designs, manufactures, and markets premium consumer electronics, software, and services globally.",
        redFlags: [
            "Decelerating revenue growth in Greater China (-13% YoY)",
            "High reliance on single product category (iPhone)",
            "Increasing pressure on services margins due to EU regulation"
        ],
        ratios: [
            { label: "Return on Equity", value: "154.3%", status: "good", category: "Performance" },
            { label: "Net Profit Margin", value: "26.1%", status: "good", category: "Performance" },
            { label: "Revenue Growth", value: "2.1%", status: "bad", category: "Growth" },
            { label: "EPS Growth (YoY)", value: "16% ", status: "good", category: "Growth" },
            { label: "Asset Turnover", value: "0.9x", status: "neutral", category: "Turnover" },
            { label: "Inventory Turnover", value: "40.2x", status: "good", category: "Turnover" },
        ],
        incomeStatement: [
            { label: "Total Revenue", q1: "94.8B", q2: "81.6B", q3: "90.1B", q4: "119.5B" },
            { label: "Cost of Revenue", q1: "51.3B", q2: "44.7B", q3: "50.1B", q4: "66.1B" },
            { label: "Gross Profit", q1: "43.5B", q2: "36.9B", q3: "40.0B", q4: "53.4B" },
            { label: "Net Income", q1: "23.6B", q2: "19.8B", q3: "22.9B", q4: "33.9B" },
        ],
        balanceSheet: [
            { label: "Total Assets", q1: "352.7B", q2: "337.4B", q3: "349.1B", q4: "381.1B" },
            { label: "Total Liabilities", q1: "290.4B", q2: "274.1B", q3: "281.3B", q4: "305.2B" },
            { label: "Total Equity", q1: "62.3B", q2: "63.3B", q3: "67.8B", q4: "75.9B" },
        ],
        cashFlowStatement: [
            { label: "Operating Cash Flow", q1: "33.9B", q2: "19.8B", q3: "22.9B", q4: "26.3B" },
            { label: "Investing Cash Flow", q1: "-4.6B", q2: "-1.2B", q3: "-2.4B", q4: "-3.1B" },
            { label: "Financing Cash Flow", q1: "-2.5B", q2: "-1.8B", q3: "-2.1B", q4: "-2.9B" },
            { label: "Free Cash Flow", q1: "29.3B", q2: "18.6B", q3: "20.5B", q4: "23.2B" },
        ],
        scorecard: {
            growth: 4,
            performance: 9,
            health: 8,
            value: 6,
            overall: 7
        },
        valuations: [
            { method: "Discounted Cash Flow (DCF)", value: "$192.40", status: "Undervalued", description: "Based on 3% terminal growth and 8.5% WACC." },
            { method: "Comparable Analysis", value: "$185.12", status: "Fair Value", description: "Median P/E of 28.4x across tech peers." },
            { method: "Analyst Price Target", value: "$210.00", status: "Undervalued", description: "Consensus from 42 institutional analysts." }
        ],
        metricHistory: [
            {
                metric: "Revenue",
                data: [
                    { period: "Q1 23", value: 117.2, formattedValue: "$117.2B" },
                    { period: "Q2 23", value: 94.8, formattedValue: "$94.8B" },
                    { period: "Q3 23", value: 81.8, formattedValue: "$81.8B" },
                    { period: "Q4 23", value: 89.5, formattedValue: "$89.5B" },
                    { period: "Q1 24", value: 119.6, formattedValue: "$119.6B" }
                ]
            },
            {
                metric: "EBITDA",
                data: [
                    { period: "Q1 23", value: 39.5, formattedValue: "$39.5B" },
                    { period: "Q2 23", value: 31.8, formattedValue: "$31.8B" },
                    { period: "Q3 23", value: 27.5, formattedValue: "$27.5B" },
                    { period: "Q4 23", value: 30.1, formattedValue: "$30.1B" },
                    { period: "Q1 24", value: 40.2, formattedValue: "$40.2B" }
                ]
            },
            {
                metric: "Net Income",
                data: [
                    { period: "Q1 23", value: 30.0, formattedValue: "$30.0B" },
                    { period: "Q2 23", value: 24.1, formattedValue: "$24.1B" },
                    { period: "Q3 23", value: 19.9, formattedValue: "$19.9B" },
                    { period: "Q4 23", value: 22.9, formattedValue: "$22.9B" },
                    { period: "Q1 24", value: 33.9, formattedValue: "$33.9B" }
                ]
            },
            {
                metric: "Free Cash Flow",
                data: [
                    { period: "Q1 23", value: 30.2, formattedValue: "$30.2B" },
                    { period: "Q2 23", value: 25.6, formattedValue: "$25.6B" },
                    { period: "Q3 23", value: 20.1, formattedValue: "$20.1B" },
                    { period: "Q4 23", value: 21.8, formattedValue: "$21.8B" },
                    { period: "Q1 24", value: 32.5, formattedValue: "$32.5B" }
                ]
            },
            {
                metric: "Price",
                data: [
                    { period: "Q1 23", value: 145.20, formattedValue: "$145.20" },
                    { period: "Q2 23", value: 162.40, formattedValue: "$162.40" },
                    { period: "Q3 23", value: 185.00, formattedValue: "$185.00" },
                    { period: "Q4 23", value: 191.20, formattedValue: "$191.20" },
                    { period: "Q1 24", value: 178.25, formattedValue: "$178.25" }
                ]
            }
        ],
        ratioDashboard: {
            profitability: {
                title: "Profitability",
                score: 9.2,
                ratios: [
                    {
                        label: "Gross Margin", value: "45.9%", status: "good",
                        history: [
                            { period: "Q1 23", value: "43.1%" }, { period: "Q2 23", value: "44.3%" },
                            { period: "Q3 23", value: "44.5%" }, { period: "Q4 23", value: "45.2%" },
                            { period: "Q1 24", value: "45.9%" }
                        ],
                        commentary: "Gross margin of 45.9% is at a 10-year high, reflecting strong pricing power and platform premium."
                    },
                    {
                        label: "Operating Margin", value: "30.7%", status: "good",
                        history: [
                            { period: "Q1 23", value: "29.1%" }, { period: "Q2 23", value: "28.5%" },
                            { period: "Q3 23", value: "29.8%" }, { period: "Q4 23", value: "30.1%" },
                            { period: "Q1 24", value: "30.7%" }
                        ],
                        commentary: "Exceptional 30.7% operating margins significantly outperform hardware industry averages."
                    },
                    {
                        label: "Net Margin", value: "26.1%", status: "good",
                        history: [
                            { period: "Q1 23", value: "25.2%" }, { period: "Q2 23", value: "24.8%" },
                            { period: "Q3 23", value: "25.5%" }, { period: "Q4 23", value: "25.9%" },
                            { period: "Q1 24", value: "26.1%" }
                        ],
                        commentary: "Stable net margins at 26.1% confirm Apple's ability to maintain high profitability during growth cooling."
                    },
                    {
                        label: "ROIC", value: "54.2%", status: "good",
                        history: [
                            { period: "Q1 23", value: "51.2%" }, { period: "Q2 23", value: "52.1%" },
                            { period: "Q3 23", value: "52.8%" }, { period: "Q4 23", value: "53.5%" },
                            { period: "Q1 24", value: "54.2%" }
                        ],
                        commentary: "Masterful capital allocation evidenced by 54.2% ROIC, doubling the tech sector median."
                    },
                    {
                        label: "ROE", value: "154.3%", status: "good",
                        history: [
                            { period: "Q1 23", value: "145.2%" }, { period: "Q2 23", value: "148.5%" },
                            { period: "Q3 23", value: "150.1%" }, { period: "Q4 23", value: "152.4%" },
                            { period: "Q1 24", value: "154.3%" }
                        ],
                        commentary: "Exceptional 154.3% ROE indicates world-class capital efficiency and aggressive share buyback support."
                    },
                ],
                insight: "Market-leading margins and ROIC demonstrate exceptional vertical integration and pricing power, although hardware margins face slight pressure from component costs."
            },
            growth: {
                title: "Growth",
                score: 6.5,
                ratios: [
                    {
                        label: "Revenue 3Y CAGR", value: "7.2%", status: "neutral",
                        history: [
                            { period: "2021", value: "6.5%" }, { period: "2022", value: "6.8%" },
                            { period: "2023", value: "7.2%" }
                        ],
                        commentary: "Revenue 3Y CAGR of 7.2% reflects a robust but maturing platform with stabilizing hardware turnover."
                    },
                    {
                        label: "EPS 3Y CAGR", value: "12.4%", status: "good",
                        history: [
                            { period: "2021", value: "10.2%" }, { period: "2022", value: "11.5%" },
                            { period: "2023", value: "12.4%" }
                        ],
                        commentary: "Superior 12.4% EPS CAGR confirms that profitability outpaces revenue through scale and efficiency."
                    },
                    {
                        label: "FCF Growth", value: "2.1%", status: "neutral",
                        history: [
                            { period: "Q1 23", value: "1.8%" }, { period: "Q2 23", value: "1.5%" },
                            { period: "Q3 23", value: "1.9%" }, { period: "Q4 23", value: "2.0%" },
                            { period: "Q1 24", value: "2.1%" }
                        ],
                        commentary: "Modest FCF growth of 2.1% is a red flag for long-term reinvestment capabilities if expansion stalls."
                    },
                ],
                insight: "Revenue growth is stable but decelerating in flagship categories. Services and AI-driven upgrades are key to maintaining the high EPS growth trajectory."
            },
            financialHealth: {
                title: "Financial Health",
                score: 8.8,
                ratios: [
                    {
                        label: "Debt to Equity", value: "1.4x", status: "neutral",
                        history: [
                            { period: "Q1 23", value: "1.6x" }, { period: "Q2 23", value: "1.5x" },
                            { period: "Q3 23", value: "1.5x" }, { period: "Q4 23", value: "1.4x" },
                            { period: "Q1 24", value: "1.4x" }
                        ]
                    },
                    {
                        label: "Net Debt to EBITDA", value: "0.2x", status: "good",
                        history: [
                            { period: "Q1 23", value: "0.4x" }, { period: "Q2 23", value: "0.3x" },
                            { period: "Q3 23", value: "0.3x" }, { period: "Q4 23", value: "0.2x" },
                            { period: "Q1 24", value: "0.2x" }
                        ]
                    },
                    {
                        label: "Interest Coverage", value: "42.1x", status: "good",
                        history: [
                            { period: "Q1 23", value: "38.5x" }, { period: "Q2 23", value: "39.2x" },
                            { period: "Q3 23", value: "40.5x" }, { period: "Q4 23", value: "41.8x" },
                            { period: "Q1 24", value: "42.1x" }
                        ]
                    },
                    {
                        label: "Current Ratio", value: "0.9x", status: "neutral",
                        history: [
                            { period: "Q1 23", value: "0.8x" }, { period: "Q2 23", value: "0.8x" },
                            { period: "Q3 23", value: "0.9x" }, { period: "Q4 23", value: "0.9x" },
                            { period: "Q1 24", value: "0.9x" }
                        ]
                    },
                ],
                insight: "Superior interest coverage and net debt levels provide a bulletproof balance sheet, allowing for aggressive capital returns despite high nominal debt-to-equity."
            },
            valuation: {
                title: "Valuation",
                score: 5.4,
                ratios: [
                    {
                        label: "P/E Ratio", value: "29.4x", status: "neutral",
                        history: [
                            { period: "Q1 23", value: "26.5x" }, { period: "Q2 23", value: "27.2x" },
                            { period: "Q3 23", value: "28.1x" }, { period: "Q4 23", value: "28.9x" },
                            { period: "Q1 24", value: "29.4x" }
                        ]
                    },
                    {
                        label: "EV/EBITDA", value: "22.1x", status: "neutral",
                        history: [
                            { period: "Q1 23", value: "19.8x" }, { period: "Q2 23", value: "20.5x" },
                            { period: "Q3 23", value: "21.2x" }, { period: "Q4 23", value: "21.8x" },
                            { period: "Q1 24", value: "22.1x" }
                        ]
                    },
                    {
                        label: "Price/Sales", value: "7.5x", status: "neutral",
                        history: [
                            { period: "Q1 23", value: "6.8x" }, { period: "Q2 23", value: "7.0x" },
                            { period: "Q3 23", value: "7.2x" }, { period: "Q4 23", value: "7.4x" },
                            { period: "Q1 24", value: "7.5x" }
                        ]
                    },
                    {
                        label: "DCF Value", value: "$192.40", status: "good",
                        history: [
                            { period: "Q1 23", value: "$180.50" }, { period: "Q2 23", value: "$185.00" },
                            { period: "Q3 23", value: "$188.20" }, { period: "Q4 23", value: "$190.10" },
                            { period: "Q1 24", value: "$192.40" }
                        ]
                    },
                    {
                        label: "Margin of Safety", value: "7.4%", status: "neutral",
                        history: [
                            { period: "Q1 23", value: "5.2%" }, { period: "Q2 23", value: "6.1%" },
                            { period: "Q3 23", value: "6.8%" }, { period: "Q4 23", value: "7.1%" },
                            { period: "Q1 24", value: "7.4%" }
                        ]
                    },
                ],
                insight: "Valuation remains at a historical premium. While DCF suggests fair value, the Margin of Safety is thin, requiring flawless execution on upcoming product cycles."
            }
        },
        technicalAnalysis: {
            trend: {
                title: "Trend",
                score: 6.5,
                ratios: [
                    {
                        label: "Price vs 200d MA", value: "-2.1%", status: "bad",
                        history: [
                            { period: "Day -4", value: "-1.5%" }, { period: "Day -3", value: "-1.8%" },
                            { period: "Day -2", value: "-2.0%" }, { period: "Day -1", value: "-2.2%" },
                            { period: "Current", value: "-2.1%" }
                        ],
                        commentary: "Trade below 200d MA is a bearish signal, indicating a lack of long-term institutional support."
                    },
                    {
                        label: "Price vs 50d MA", value: "+1.8%", status: "good",
                        history: [
                            { period: "Day -4", value: "+0.5%" }, { period: "Day -3", value: "+0.8%" },
                            { period: "Day -2", value: "+1.2%" }, { period: "Day -1", value: "+1.5%" },
                            { period: "Current", value: "+1.8%" }
                        ],
                        commentary: "Recent 1.8% clearance of 50d MA suggests a short-term tactical recovery is in progress."
                    },
                ],
                insight: "AAPL is currently in a consolidation phase. While holding above the 50-day MA, it faces stiff resistance at the 200-day mark, suggesting a lack of long-term trend conviction."
            },
            momentum: {
                title: "Momentum",
                score: 7.2,
                ratios: [
                    {
                        label: "RSI (14)", value: "52.4", status: "neutral",
                        history: [
                            { period: "Day -4", value: "45.2" }, { period: "Day -3", value: "48.1" },
                            { period: "Day -2", value: "50.5" }, { period: "Day -1", value: "51.8" },
                            { period: "Current", value: "52.4" }
                        ]
                    },
                    {
                        label: "MACD", value: "+0.45", status: "good",
                        history: [
                            { period: "Day -4", value: "-0.12" }, { period: "Day -3", value: "-0.05" },
                            { period: "Day -2", value: "+0.15" }, { period: "Day -1", value: "+0.32" },
                            { period: "Current", value: "+0.45" }
                        ]
                    },
                ],
                insight: "Momentum is shifting positive. A recent MACD bullish crossover combined with a rising RSI indicates that buying pressure is slowly rebuilding after the recent correction."
            },
            risk: {
                title: "Risk",
                score: 8.1,
                ratios: [
                    {
                        label: "Beta (5Y)", value: "1.28", status: "neutral",
                        history: [
                            { period: "Q1 23", value: "1.25" }, { period: "Q2 23", value: "1.26" },
                            { period: "Q3 23", value: "1.28" }, { period: "Q4 23", value: "1.27" },
                            { period: "Current", value: "1.28" }
                        ]
                    },
                    {
                        label: "Max Drawdown", value: "-14.2%", status: "good",
                        history: [
                            { period: "2021", value: "-18.5%" }, { period: "2022", value: "-25.2%" },
                            { period: "2023", value: "-14.2%" }
                        ]
                    },
                    {
                        label: "Volatility", value: "22.1%", status: "neutral",
                        history: [
                            { period: "Q1 23", value: "24.5%" }, { period: "Q2 23", value: "21.2%" },
                            { period: "Q3 23", value: "23.8%" }, { period: "Q4 23", value: "20.1%" },
                            { period: "Current", value: "22.1%" }
                        ]
                    }
                ],
                insight: "Risk profile remains extremely favorable compared to the broader tech sector. While beta is slightly above 1, the low Max Drawdown demonstrates Apple's defensive qualities."
            }
        }
    },
    {
        symbol: "MSFT",
        name: "Microsoft Corp.",
        price: 402.12,
        change: 5.67,
        changePercent: 1.43,
        description: "Microsoft Corporation develops, licenses, and supports software, services, devices, and solutions worldwide. The company operates in three segments: Productivity and Business Processes, Intelligent Cloud, and More Personal Computing. Its products include operating systems; cross-device productivity applications; server applications; business solution applications; desktop and server management tools; software development tools; and video games.",
        marketCap: "3.12T",
        peRatio: "36.50",
        volume: "22.1M",
        high52Week: "$420.82",
        low52Week: "$310.20",
        sector: "Technology",
        exchange: "NASDAQ",
        foundedYear: 1975,
        headquarters: "Redmond, WA",
        employees: "221,000",
        shortDescription: "Global leader in software, cloud computing (Azure), enterprise solutions, and consumer technology.",
        redFlags: [],
        ratios: [
            { label: "Return on Equity", value: "38.5%", status: "good", category: "Performance" },
            { label: "Revenue Growth", value: "17.6%", status: "good", category: "Growth" },
            { label: "Asset Turnover", value: "0.6x", status: "neutral", category: "Turnover" },
        ],
        incomeStatement: [
            { label: "Total Revenue", q1: "52.7B", q2: "56.2B", q3: "60.1B", q4: "62.0B" },
            { label: "Net Income", q1: "18.3B", q2: "20.1B", q3: "22.3B", q4: "21.9B" },
        ],
        balanceSheet: [
            { label: "Total Assets", q1: "412.8B", q2: "420.5B", q3: "435.2B", q4: "440.0B" },
            { label: "Total Liabilities", q1: "205.1B", q2: "210.3B", q3: "215.8B", q4: "218.0B" },
        ],
        cashFlowStatement: [
            { label: "Operating Cash Flow", q1: "24.2B", q2: "26.1B", q3: "28.3B", q4: "29.5B" },
            { label: "Free Cash Flow", q1: "18.1B", q2: "19.5B", q3: "21.2B", q4: "20.8B" },
        ],
        scorecard: {
            growth: 9,
            performance: 9,
            health: 9,
            value: 5,
            overall: 8
        },
        valuations: [
            { method: "Discounted Cash Flow (DCF)", value: "$415.20", status: "Fair Value", description: "Aggressive cloud growth assumptions." },
            { method: "Comparable Analysis", value: "$398.00", status: "Fair Value", description: "P/E parity with AWS segment growth." },
        ],
        metricHistory: [
            {
                metric: "Revenue",
                data: [
                    { period: "Q1 23", value: 52.7, formattedValue: "$52.7B" },
                    { period: "Q2 23", value: 56.2, formattedValue: "$56.2B" },
                    { period: "Q3 23", value: 54.1, formattedValue: "$54.1B" },
                    { period: "Q4 23", value: 59.5, formattedValue: "$59.5B" },
                    { period: "Q1 24", value: 62.1, formattedValue: "$62.1B" }
                ]
            },
            {
                metric: "EBITDA",
                data: [
                    { period: "Q1 23", value: 24.5, formattedValue: "$24.5B" },
                    { period: "Q2 23", value: 27.1, formattedValue: "$27.1B" },
                    { period: "Q3 23", value: 25.8, formattedValue: "$25.8B" },
                    { period: "Q4 23", value: 28.4, formattedValue: "$28.4B" },
                    { period: "Q1 24", value: 30.2, formattedValue: "$30.2B" }
                ]
            },
            {
                metric: "Net Income",
                data: [
                    { period: "Q1 23", value: 16.4, formattedValue: "$16.4B" },
                    { period: "Q2 23", value: 20.1, formattedValue: "$20.1B" },
                    { period: "Q3 23", value: 18.3, formattedValue: "$18.3B" },
                    { period: "Q4 23", value: 22.3, formattedValue: "$22.3B" },
                    { period: "Q1 24", value: 24.5, formattedValue: "$24.5B" }
                ]
            },
            {
                metric: "Free Cash Flow",
                data: [
                    { period: "Q1 23", value: 13.5, formattedValue: "$13.5B" },
                    { period: "Q2 23", value: 16.8, formattedValue: "$16.8B" },
                    { period: "Q3 23", value: 14.1, formattedValue: "$14.1B" },
                    { period: "Q4 23", value: 18.5, formattedValue: "$18.5B" },
                    { period: "Q1 24", value: 20.1, formattedValue: "$20.1B" }
                ]
            },
            {
                metric: "Market Cap",
                data: [
                    { period: "Q1 23", value: 2.1, formattedValue: "$2.1T" },
                    { period: "Q2 23", value: 2.4, formattedValue: "$2.4T" },
                    { period: "Q3 23", value: 2.7, formattedValue: "$2.7T" },
                    { period: "Q4 23", value: 3.1, formattedValue: "$3.1T" },
                    { period: "Q1 24", value: 3.15, formattedValue: "$3.15T" }
                ]
            },
            {
                metric: "Price",
                data: [
                    { period: "Q1 23", value: 245.10, formattedValue: "$245.10" },
                    { period: "Q2 23", value: 310.20, formattedValue: "$310.20" },
                    { period: "Q3 23", value: 345.50, formattedValue: "$345.50" },
                    { period: "Q4 23", value: 375.10, formattedValue: "$375.10" },
                    { period: "Q1 24", value: 402.12, formattedValue: "$402.12" }
                ]
            }
        ],
        ratioDashboard: {
            profitability: {
                title: "Profitability",
                score: 9.5,
                ratios: [
                    {
                        label: "Gross Margin", value: "68.9%", status: "good",
                        history: [
                            { period: "Q1 23", value: "67.2%" }, { period: "Q2 23", value: "67.8%" },
                            { period: "Q3 23", value: "68.1%" }, { period: "Q4 23", value: "68.5%" },
                            { period: "Q1 24", value: "68.9%" }
                        ],
                        commentary: "Exceptional 68.9% gross margin reflects Azure's massive scale and the high-margin nature of SaaS expansion."
                    },
                    {
                        label: "Operating Margin", value: "44.1%", status: "good",
                        history: [
                            { period: "Q1 23", value: "41.5%" }, { period: "Q2 23", value: "42.1%" },
                            { period: "Q3 23", value: "43.2%" }, { period: "Q4 23", value: "43.8%" },
                            { period: "Q1 24", value: "44.1%" }
                        ]
                    },
                    {
                        label: "Net Margin", value: "35.3%", status: "good",
                        history: [
                            { period: "Q1 23", value: "33.8%" }, { period: "Q2 23", value: "34.2%" },
                            { period: "Q3 23", value: "34.8%" }, { period: "Q4 23", value: "35.1%" },
                            { period: "Q1 24", value: "35.3%" }
                        ]
                    },
                    {
                        label: "ROIC", value: "28.4%", status: "good",
                        history: [
                            { period: "Q1 23", value: "26.5%" }, { period: "Q2 23", value: "27.1%" },
                            { period: "Q3 23", value: "27.8%" }, { period: "Q4 23", value: "28.1%" },
                            { period: "Q1 24", value: "28.4%" }
                        ]
                    },
                    {
                        label: "ROE", value: "38.5%", status: "good",
                        history: [
                            { period: "Q1 23", value: "35.2%" }, { period: "Q2 23", value: "36.5%" },
                            { period: "Q3 23", value: "37.2%" }, { period: "Q4 23", value: "38.1%" },
                            { period: "Q1 24", value: "38.5%" }
                        ],
                        commentary: "Robust 38.5% ROE confirms Microsoft's ability to generate high returns on AI-focused R&D."
                    },
                ],
                insight: "Exceptional efficiency driven by Azure's high-margin scaling. ROIC of 28.4% is near-record highs, signaling dominant competitive positioning."
            },
            growth: {
                title: "Growth",
                score: 9.1,
                ratios: [
                    {
                        label: "Revenue 3Y CAGR", value: "14.2%", status: "good",
                        history: [
                            { period: "2021", value: "11.5%" }, { period: "2022", value: "13.2%" },
                            { period: "2023", value: "14.2%" }
                        ]
                    },
                    {
                        label: "EPS 3Y CAGR", value: "18.5%", status: "good",
                        history: [
                            { period: "2021", value: "15.2%" }, { period: "2022", value: "17.1%" },
                            { period: "2023", value: "18.5%" }
                        ]
                    },
                    {
                        label: "FCF Growth", value: "11.6%", status: "good",
                        history: [
                            { period: "Q1 23", value: "9.2%" }, { period: "Q2 23", value: "10.1%" },
                            { period: "Q3 23", value: "10.8%" }, { period: "Q4 23", value: "11.2%" },
                            { period: "Q1 24", value: "11.6%" }
                        ]
                    },
                ],
                insight: "3Y CAGR reflects stable compounding. FCF growth of 11.6% supports $20B+ quarterly cash returns while funding massive AI infrastructure CAPEX."
            },
            financialHealth: {
                title: "Financial Health",
                score: 9.4,
                ratios: [
                    {
                        label: "Debt to Equity", value: "0.2x", status: "good",
                        history: [
                            { period: "Q1 23", value: "0.3x" }, { period: "Q2 23", value: "0.3x" },
                            { period: "Q3 23", value: "0.2x" }, { period: "Q4 23", value: "0.2x" },
                            { period: "Q1 24", value: "0.2x" }
                        ]
                    },
                    {
                        label: "Net Debt to EBITDA", value: "-0.4x", status: "good",
                        history: [
                            { period: "Q1 23", value: "-0.2x" }, { period: "Q2 23", value: "-0.3x" },
                            { period: "Q3 23", value: "-0.3x" }, { period: "Q4 23", value: "-0.4x" },
                            { period: "Q1 24", value: "-0.4x" }
                        ]
                    },
                    {
                        label: "Interest Coverage", value: "85.2x", status: "good",
                        history: [
                            { period: "Q1 23", value: "78.5x" }, { period: "Q2 23", value: "80.2x" },
                            { period: "Q3 23", value: "82.5x" }, { period: "Q4 23", value: "84.1x" },
                            { period: "Q1 24", value: "85.2x" }
                        ]
                    },
                    {
                        label: "Current Ratio", value: "2.1x", status: "good",
                        history: [
                            { period: "Q1 23", value: "1.9x" }, { period: "Q2 23", value: "2.0x" },
                            { period: "Q3 23", value: "2.0x" }, { period: "Q4 23", value: "2.1x" },
                            { period: "Q1 24", value: "2.1x" }
                        ]
                    },
                ],
                insight: "Prime balance sheet strength. Negative net debt to EBITDA indicates Microsoft is effectively over-capitalized, giving it immense strategic flexibility."
            },
            valuation: {
                title: "Valuation",
                score: 4.8,
                ratios: [
                    {
                        label: "P/E Ratio", value: "36.5x", status: "bad",
                        history: [
                            { period: "Q1 23", value: "32.1x" }, { period: "Q2 23", value: "33.5x" },
                            { period: "Q3 23", value: "34.8x" }, { period: "Q4 23", value: "35.9x" },
                            { period: "Q1 24", value: "36.5x" }
                        ]
                    },
                    {
                        label: "EV/EBITDA", value: "25.4x", status: "bad",
                        history: [
                            { period: "Q1 23", value: "22.1x" }, { period: "Q2 23", value: "23.2x" },
                            { period: "Q3 23", value: "24.1x" }, { period: "Q4 23", value: "24.9x" },
                            { period: "Q1 24", value: "25.4x" }
                        ]
                    },
                    {
                        label: "Price/Sales", value: "12.2x", status: "bad",
                        history: [
                            { period: "Q1 23", value: "10.5x" }, { period: "Q2 23", value: "11.1x" },
                            { period: "Q3 23", value: "11.5x" }, { period: "Q4 23", value: "11.9x" },
                            { period: "Q1 24", value: "12.2x" }
                        ]
                    },
                    {
                        label: "DCF Value", value: "$415.20", status: "neutral",
                        history: [
                            { period: "Q1 23", value: "$380.12" }, { period: "Q2 23", value: "$392.45" },
                            { period: "Q3 23", value: "$401.20" }, { period: "Q4 23", value: "$410.50" },
                            { period: "Q1 24", value: "$415.20" }
                        ]
                    },
                    {
                        label: "Margin of Safety", value: "3.2%", status: "bad",
                        history: [
                            { period: "Q1 23", value: "1.2%" }, { period: "Q2 23", value: "1.8%" },
                            { period: "Q3 23", value: "2.5%" }, { period: "Q4 23", value: "2.9%" },
                            { period: "Q1 24", value: "3.2%" }
                        ]
                    },
                ],
                insight: "Premium multiples reflect AI leadership expectations. P/E of 36.5x is elevated but supported by the 18.5% EPS CAGR. Margin of safety is currently low."
            }
        },
        technicalAnalysis: {
            trend: {
                title: "Trend",
                score: 9.2,
                ratios: [
                    {
                        label: "Price vs 200d MA", value: "+8.5%", status: "good",
                        history: [
                            { period: "Day -4", value: "+7.2%" }, { period: "Day -3", value: "+7.8%" },
                            { period: "Day -2", value: "+8.1%" }, { period: "Day -1", value: "+8.3%" },
                            { period: "Current", value: "+8.5%" }
                        ]
                    },
                    {
                        label: "Price vs 50d MA", value: "+3.2%", status: "good",
                        history: [
                            { period: "Day -4", value: "+1.2%" }, { period: "Day -3", value: "+1.8%" },
                            { period: "Day -2", value: "+2.5%" }, { period: "Day -1", value: "+3.0%" },
                            { period: "Current", value: "+3.2%" }
                        ]
                    },
                ],
                insight: "MSFT exhibits one of the strongest bullish trends among megacaps. Trading comfortably above all major moving averages, the stock is in a clear mark-up phase with technical support structure holding firm."
            },
            momentum: {
                title: "Momentum",
                score: 8.5,
                ratios: [
                    {
                        label: "RSI (14)", value: "62.1", status: "neutral",
                        history: [
                            { period: "Day -4", value: "58.2" }, { period: "Day -3", value: "60.1" },
                            { period: "Day -2", value: "61.5" }, { period: "Day -1", value: "61.8" },
                            { period: "Current", value: "62.1" }
                        ]
                    },
                    {
                        label: "MACD", value: "+1.20", status: "good",
                        history: [
                            { period: "Day -4", value: "+0.85" }, { period: "Day -3", value: "+0.95" },
                            { period: "Day -2", value: "+1.05" }, { period: "Day -1", value: "+1.15" },
                            { period: "Current", value: "+1.20" }
                        ]
                    },
                ],
                insight: "Momentum is strong and broad-based. While the RSI indicates MSFT is reaching 'overbought' territory, the persistent MACD strength suggests that the current rally still has institutional backing."
            },
            risk: {
                title: "Risk",
                score: 9.5,
                ratios: [
                    {
                        label: "Beta (5Y)", value: "0.92", status: "good",
                        history: [
                            { period: "Q1 23", value: "0.95" }, { period: "Q2 23", value: "0.94" },
                            { period: "Q3 23", value: "0.92" }, { period: "Q4 23", value: "0.93" },
                            { period: "Current", value: "0.92" }
                        ]
                    },
                    {
                        label: "Max Drawdown", value: "-10.5%", status: "good",
                        history: [
                            { period: "2021", value: "-12.5%" }, { period: "2022", value: "-18.2%" },
                            { period: "2023", value: "-10.5%" }
                        ]
                    },
                    {
                        label: "Volatility", value: "18.2%", status: "good",
                        history: [
                            { period: "Q1 23", value: "20.5%" }, { period: "Q2 23", value: "19.2%" },
                            { period: "Q3 23", value: "18.8%" }, { period: "Q4 23", value: "18.5%" },
                            { period: "Current", value: "18.2%" }
                        ]
                    }
                ],
                insight: "Microsoft currently offers the best risk-adjusted profile in the sector. A beta below 1.0 combined with exceptionally low annualized volatility makes it a rare 'defensive growth' play."
            }
        }
    },
    {
        symbol: "TSLA",
        name: "Tesla Inc.",
        price: 175.40,
        change: -3.50,
        changePercent: -1.96,
        description: "Tesla, Inc. designs, develops, manufactures, leases, and sells electric vehicles, and energy generation and storage systems in the United States, China, and internationally. The company operates in two segments, Automotive, and Energy Generation and Storage. It offers Model 3 and Model Y vehicles; and Model S and X vehicles. The company also offers solar energy generation and energy storage products.",
        marketCap: "550.4B",
        peRatio: "42.30",
        volume: "95.2M",
        high52Week: "$299.29",
        low52Week: "$152.37",
        sector: "Automotive",
        exchange: "NASDAQ",
        foundedYear: 2003,
        headquarters: "Austin, TX",
        employees: "140,000",
        shortDescription: "Pioneers electric vehicle manufacturing, sustainable energy storage, and autonomous driving technology.",
        redFlags: [
            "Contracting operating margins due to aggressive price cuts",
            "Slowdown in global EV demand growth",
            "Regulatory risks regarding FSD and Autopilot"
        ],
        ratios: [
            { label: "Operating Margin", value: "8.2%", status: "bad", category: "Performance" },
            { label: "Net Profit Margin", value: "15.5%", status: "neutral", category: "Performance" },
            { label: "Revenue Growth", value: "3.5%", status: "bad", category: "Growth" },
            { label: "EPS Growth", value: "-40%", status: "bad", category: "Growth" },
            { label: "Inventory Turnover", value: "6.8x", status: "neutral", category: "Turnover" },
            { label: "Asset Turnover", value: "0.9x", status: "neutral", category: "Turnover" },
        ],
        incomeStatement: [
            { label: "Total Revenue", q1: "23.3B", q2: "24.9B", q3: "25.2B", q4: "25.1B" },
            { label: "Net Income", q1: "2.5B", q2: "2.7B", q3: "1.8B", q4: "7.9B" },
        ],
        balanceSheet: [
            { label: "Total Assets", q1: "86.8B", q2: "90.6B", q3: "93.9B", q4: "106.6B" },
            { label: "Total Liabilities", q1: "34.1B", q2: "36.2B", q3: "36.8B", q4: "43.0B" },
        ],
        cashFlowStatement: [
            { label: "Operating Cash Flow", q1: "3.5B", q2: "3.1B", q3: "2.8B", q4: "4.2B" },
            { label: "Free Cash Flow", q1: "0.4B", q2: "0.6B", q3: "-0.2B", q4: "1.2B" },
        ],
        scorecard: {
            growth: 6,
            performance: 5,
            health: 7,
            value: 3,
            overall: 5
        },
        valuations: [
            { method: "Discounted Cash Flow (DCF)", value: "$145.00", status: "Overvalued", description: "Reflecting margin contraction in EV sector." },
            { method: "Comparable Analysis", value: "$132.50", status: "Overvalued", description: "Multiple contraction relative to OEM peers." },
        ],
        metricHistory: [
            {
                metric: "Revenue",
                data: [
                    { period: "Q1 23", value: 23.3, formattedValue: "$23.3B" },
                    { period: "Q2 23", value: 24.9, formattedValue: "$24.9B" },
                    { period: "Q3 23", value: 23.4, formattedValue: "$23.4B" },
                    { period: "Q4 23", value: 25.2, formattedValue: "$25.2B" },
                    { period: "Q1 24", value: 21.3, formattedValue: "$21.3B" }
                ]
            },
            {
                metric: "EBITDA",
                data: [
                    { period: "Q1 23", value: 4.3, formattedValue: "$4.3B" },
                    { period: "Q2 23", value: 4.6, formattedValue: "$4.6B" },
                    { period: "Q3 23", value: 3.8, formattedValue: "$3.8B" },
                    { period: "Q4 23", value: 3.9, formattedValue: "$3.9B" },
                    { period: "Q1 24", value: 3.1, formattedValue: "$3.1B" }
                ]
            },
            {
                metric: "Net Income",
                data: [
                    { period: "Q1 23", value: 2.5, formattedValue: "$2.5B" },
                    { period: "Q2 23", value: 2.7, formattedValue: "$2.7B" },
                    { period: "Q3 23", value: 1.9, formattedValue: "$1.9B" },
                    { period: "Q4 23", value: 7.9, formattedValue: "$7.9B" },
                    { period: "Q1 24", value: 1.1, formattedValue: "$1.1B" }
                ]
            },
            {
                metric: "Free Cash Flow",
                data: [
                    { period: "Q1 23", value: 0.4, formattedValue: "$0.4B" },
                    { period: "Q2 23", value: 1.0, formattedValue: "$1.0B" },
                    { period: "Q3 23", value: 0.8, formattedValue: "$0.8B" },
                    { period: "Q4 23", value: 2.1, formattedValue: "$2.1B" },
                    { period: "Q1 24", value: -2.5, formattedValue: "-$2.5B" }
                ]
            },
            {
                metric: "Price",
                data: [
                    { period: "Q1 23", value: 245.10, formattedValue: "$245.10" },
                    { period: "Q2 23", value: 265.40, formattedValue: "$265.40" },
                    { period: "Q3 23", value: 210.20, formattedValue: "$210.20" },
                    { period: "Q4 23", value: 248.50, formattedValue: "$248.50" },
                    { period: "Q1 24", value: 175.40, formattedValue: "$175.40" }
                ]
            }
        ],
        ratioDashboard: {
            profitability: {
                title: "Profitability",
                score: 5.2,
                ratios: [
                    {
                        label: "Gross Margin", value: "18.2%", status: "neutral",
                        history: [
                            { period: "Q1 23", value: "24.1%" }, { period: "Q2 23", value: "21.5%" },
                            { period: "Q3 23", value: "19.8%" }, { period: "Q4 23", value: "18.5%" },
                            { period: "Q1 24", value: "18.2%" }
                        ],
                        commentary: "Gross Margin has collapsed to 18.2% as price wars in China erode the high-end EV narrative."
                    },
                    {
                        label: "Operating Margin", value: "8.2%", status: "bad",
                        history: [
                            { period: "Q1 23", value: "15.2%" }, { period: "Q2 23", value: "12.8%" },
                            { period: "Q3 23", value: "10.5%" }, { period: "Q4 23", value: "9.2%" },
                            { period: "Q1 24", value: "8.2%" }
                        ],
                        commentary: "Operating margins at 8.2% are the primary red flag, indicating Tesla is currently a high-cost outlier in the tech sector."
                    },
                    {
                        label: "Net Margin", value: "15.5%", status: "neutral",
                        history: [
                            { period: "Q1 23", value: "16.8%" }, { period: "Q2 23", value: "16.2%" },
                            { period: "Q3 23", value: "15.8%" }, { period: "Q4 23", value: "15.6%" },
                            { period: "Q1 24", value: "15.5%" }
                        ]
                    },
                    {
                        label: "ROIC", value: "12.4%", status: "neutral",
                        history: [
                            { period: "Q1 23", value: "18.5%" }, { period: "Q2 23", value: "16.2%" },
                            { period: "Q3 23", value: "14.8%" }, { period: "Q4 23", value: "13.2%" },
                            { period: "Q1 24", value: "12.4%" }
                        ]
                    },
                    {
                        label: "ROE", value: "14.1%", status: "neutral",
                        history: [
                            { period: "Q1 23", value: "21.2%" }, { period: "Q2 23", value: "18.5%" },
                            { period: "Q3 23", value: "16.8%" }, { period: "Q4 23", value: "15.2%" },
                            { period: "Q1 24", value: "14.1%" }
                        ]
                    },
                ],
                insight: "Severe margin compression as Tesla sacrifices profit for volume. 18.2% Gross Margin is a critical multi-year low, signaling structural EV sector headwinds."
            },
            growth: {
                title: "Growth",
                score: 7.8,
                ratios: [
                    {
                        label: "Revenue 3Y CAGR", value: "35.2%", status: "good",
                        history: [
                            { period: "2021", value: "45.2%" }, { period: "2022", value: "40.1%" },
                            { period: "2023", value: "35.2%" }
                        ]
                    },
                    {
                        label: "EPS 3Y CAGR", value: "-12.4%", status: "bad",
                        history: [
                            { period: "2021", value: "152.4%" }, { period: "2022", value: "45.2%" },
                            { period: "2023", value: "-12.4%" }
                        ]
                    },
                    {
                        label: "FCF Growth", value: "-45.1%", status: "bad",
                        history: [
                            { period: "Q1 23", value: "10.5%" }, { period: "Q2 23", value: "-8.2%" },
                            { period: "Q3 23", value: "-15.4%" }, { period: "Q4 23", value: "-32.1%" },
                            { period: "Q1 24", value: "-45.1%" }
                        ]
                    },
                ],
                insight: "Growth narrative is under extreme pressure. Negative FCF and -12.4% EPS CAGR indicate a transition from hyper-growth to a high-CAPEX investment phase."
            },
            financialHealth: {
                title: "Financial Health",
                score: 7.2,
                ratios: [
                    {
                        label: "Debt to Equity", value: "0.1x", status: "good",
                        history: [
                            { period: "Q1 23", value: "0.15x" }, { period: "Q2 23", value: "0.14x" },
                            { period: "Q3 23", value: "0.12x" }, { period: "Q4 23", value: "0.11x" },
                            { period: "Q1 24", value: "0.1x" }
                        ]
                    },
                    {
                        label: "Net Debt to EBITDA", value: "-1.2x", status: "good",
                        history: [
                            { period: "Q1 23", value: "-0.8x" }, { period: "Q2 23", value: "-0.9x" },
                            { period: "Q3 23", value: "-1.0x" }, { period: "Q4 23", value: "-1.1x" },
                            { period: "Q1 24", value: "-1.2x" }
                        ]
                    },
                    {
                        label: "Interest Coverage", value: "12.4x", status: "good",
                        history: [
                            { period: "Q1 23", value: "22.5x" }, { period: "Q2 23", value: "18.2x" },
                            { period: "Q3 23", value: "15.4x" }, { period: "Q4 23", value: "14.1x" },
                            { period: "Q1 24", value: "12.4x" }
                        ]
                    },
                    {
                        label: "Current Ratio", value: "1.7x", status: "good",
                        history: [
                            { period: "Q1 23", value: "1.8x" }, { period: "Q2 23", value: "1.7x" },
                            { period: "Q3 23", value: "1.7x" }, { period: "Q4 23", value: "1.7x" },
                            { period: "Q1 24", value: "1.7x" }
                        ]
                    },
                ],
                insight: "Financial health remains the bright spot. Extremely low debt levels (0.1x D/E) provide a crucial buffer as the company navigates operational turnover."
            },
            valuation: {
                title: "Valuation",
                score: 3.1,
                ratios: [
                    {
                        label: "P/E Ratio", value: "42.3x", status: "bad",
                        history: [
                            { period: "Q1 23", value: "65.2x" }, { period: "Q2 23", value: "72.4x" },
                            { period: "Q3 23", value: "58.1x" }, { period: "Q4 23", value: "52.4x" },
                            { period: "Q1 24", value: "42.3x" }
                        ]
                    },
                    {
                        label: "EV/EBITDA", value: "32.1x", status: "bad",
                        history: [
                            { period: "Q1 23", value: "42.5x" }, { period: "Q2 23", value: "38.2x" },
                            { period: "Q3 23", value: "35.4x" }, { period: "Q4 23", value: "34.1x" },
                            { period: "Q1 24", value: "32.1x" }
                        ]
                    },
                    {
                        label: "Price/Sales", value: "6.8x", status: "bad",
                        history: [
                            { period: "Q1 23", value: "8.2x" }, { period: "Q2 23", value: "9.1x" },
                            { period: "Q3 23", value: "8.5x" }, { period: "Q4 23", value: "7.8x" },
                            { period: "Q1 24", value: "6.8x" }
                        ]
                    },
                    {
                        label: "DCF Value", value: "$145.00", status: "bad",
                        history: [
                            { period: "Q1 23", value: "$210.12" }, { period: "Q2 23", value: "$195.45" },
                            { period: "Q3 23", value: "$182.20" }, { period: "Q4 23", value: "$165.50" },
                            { period: "Q1 24", value: "$145.00" }
                        ]
                    },
                    {
                        label: "Margin of Safety", value: "-18.2%", status: "bad",
                        history: [
                            { period: "Q1 23", value: "12.5%" }, { period: "Q2 23", value: "5.2%" },
                            { period: "Q3 23", value: "0.1%" }, { period: "Q4 23", value: "-8.4%" },
                            { period: "Q1 24", value: "-18.2%" }
                        ]
                    },
                ],
                insight: "The 42.3x P/E is speculative, pricing in future AI/Robotaxi gains rather than current earnings. Negative 18% MOS suggests significant correction risk."
            }
        },
        technicalAnalysis: {
            trend: {
                title: "Trend",
                score: 2.1,
                ratios: [
                    {
                        label: "Price vs 200d MA", value: "-22.4%", status: "bad",
                        history: [
                            { period: "Day -4", value: "-20.5%" }, { period: "Day -3", value: "-21.2%" },
                            { period: "Day -2", value: "-21.8%" }, { period: "Day -1", value: "-22.1%" },
                            { period: "Current", value: "-22.4%" }
                        ]
                    },
                    {
                        label: "Price vs 50d MA", value: "-8.1%", status: "bad",
                        history: [
                            { period: "Day -4", value: "-5.2%" }, { period: "Day -3", value: "-6.1%" },
                            { period: "Day -2", value: "-7.0%" }, { period: "Day -1", value: "-7.8%" },
                            { period: "Current", value: "-8.1%" }
                        ]
                    },
                ],
                insight: "TSLA is in a major long-term downtrend. The stock is pinned below both its 50 and 200-day moving averages, indicating that every relief rally is met with aggressive institutional selling."
            },
            momentum: {
                title: "Momentum",
                score: 3.2,
                ratios: [
                    {
                        label: "RSI (14)", value: "32.5", status: "neutral",
                        history: [
                            { period: "Day -4", value: "35.2" }, { period: "Day -3", value: "34.1" },
                            { period: "Day -2", value: "33.5" }, { period: "Day -1", value: "33.0" },
                            { period: "Current", value: "32.5" }
                        ]
                    },
                    {
                        label: "MACD", value: "-2.45", status: "bad",
                        history: [
                            { period: "Day -4", value: "-1.85" }, { period: "Day -3", value: "-2.10" },
                            { period: "Day -2", value: "-2.25" }, { period: "Day -1", value: "-2.35" },
                            { period: "Current", value: "-2.45" }
                        ]
                    },
                ],
                insight: "Momentum indicators remain deeply bearish. While the RSI is approaching oversold territory, the lack of a positive MACD crossover suggests a bottom has yet to form."
            },
            risk: {
                title: "Risk",
                score: 4.5,
                ratios: [
                    {
                        label: "Beta (5Y)", value: "2.15", status: "bad",
                        history: [
                            { period: "Q1 23", value: "2.05" }, { period: "Q2 23", value: "2.10" },
                            { period: "Q3 23", value: "2.15" }, { period: "Q4 23", value: "2.12" },
                            { period: "Current", value: "2.15" }
                        ]
                    },
                    {
                        label: "Max Drawdown", value: "-45.2%", status: "bad",
                        history: [
                            { period: "2021", value: "-35.2%" }, { period: "2022", value: "-72.1%" },
                            { period: "2023", value: "-45.2%" }
                        ]
                    },
                    {
                        label: "Volatility", value: "48.5%", status: "bad",
                        history: [
                            { period: "Q1 23", value: "45.2%" }, { period: "Q2 23", value: "50.1%" },
                            { period: "Q3 23", value: "47.8%" }, { period: "Q4 23", value: "49.5%" },
                            { period: "Current", value: "48.5%" }
                        ]
                    }
                ],
                insight: "Volatility levels are extremely elevated. A high beta and severe drawdown history indicate that Tesla is currently one of the highest-risk names in the large-cap universe."
            }
        }
    }
];

export const MOCK_NEWS: NewsItem[] = [
    {
        id: "1",
        title: "Apple Vision Pro demand higher than expected",
        source: "TechCrunch",
        time: "2 hours ago",
        summary: "Early pre-order data suggests that the demand for Apple's new spatial computing headset is outpacing initial supply chain estimates.",
        url: "#"
    },
    {
        id: "2",
        title: "Analyst upgrades Apple stock to Buy",
        source: "Bloomberg",
        time: "5 hours ago",
        summary: "Noted analyst Dan Ives has raised his price target for AAPL, citing strong services growth and iPhone cycle stability.",
        url: "#"
    },
    {
        id: "3",
        title: "Regulatory challenges in EU for Big Tech",
        source: "Reuters",
        time: "1 day ago",
        summary: "New Digital Markets Act (DMA) compliance deadlines are approaching for gatekeepers including Apple, Google, and Microsoft.",
        url: "#"
    }
];

export interface AIInsight {
    intelligenceCore: {
        analysis: string;
        ratiosAnalyzed: string[];
        greenFlags: string[];
        redFlags: string[];
    };
    marketPulse: string;
}

export const MOCK_INSIGHTS: Record<string, AIInsight> = {
    "AAPL": {
        intelligenceCore: {
            analysis: "Apple's structural health remains robust with an ROE of 154.3%, yet Eos detects a significant divergence between financial strength and technical momentum. While quarterly price history shows a 22% gain over 12 months, current indicators show Price languishing near 200d support, correlating with the 2.1% stalling revenue growth. Eos cross-references these numerical signals with news of EU regulatory pressure, suggesting that the premium valuation multiple (29.4x) is increasingly reliant on AI-led hardware cycles rather than immediate top-line expansion.",
            ratiosAnalyzed: ["ROE", "Revenue Growth", "Moving Averages"],
            greenFlags: [
                "Dominant Services ecosystem providing high-margin recurring cash flow",
                "World-class ROE of 154.3% indicating exceptional capital efficiency",
                "Price maintained above 200d MA despite significant regulatory news noise"
            ],
            redFlags: [
                "Stalling growth engine (2.1% YoY) suggests hardware platform maturity",
                "RSI neutral-to-bearish indicating lack of aggressive accumulation",
                "13% revenue contraction in Greater China creating a fundamental headwind"
            ]
        },
        marketPulse: "Global sentiment is a tapestry of short-term caution and long-term speculation. While news of antitrust litigation creates high-frequency volatility, the technical price chart remains defensively positioned. Retail data indicates resilience, but Eos detection systems flag lengthening hardware cycles as the primary risk to valuation. The pulse is 65% bullish on AI prospects, but fundamental ratios demand a cautious approach to entry timing."
    },
    "MSFT": {
        intelligenceCore: {
            analysis: "Microsoft is operating at peak influence, where a 17.6% revenue growth ratio perfectly validates the aggressive technical price trajectory (RSI: 65). Eos identifies a 'Golden Cross' pattern where the 50d MA has decisively cleared the 200d MA, fundamentally supported by Azure's AI leadership. The 38.5% ROE confirms that capital is being efficiently deployed into the Copilot ecosystem. While news of regulatory cloud-bundling increases, the technical trend suggests institutional accumulation remains the dominant force.",
            ratiosAnalyzed: ["Revenue Growth", "RSI", "Cloud Margins"],
            greenFlags: [
                "Strong bullish technical trend with Price trading 12% above 200d MA",
                "Double-digit revenue growth (17.6%) outperforming larger tech peers",
                "Early AI monetization leadership reflected in expanding operating scores"
            ],
            redFlags: [
                "Premium P/E of 36.5x leaves minimal margin for earnings execution errors",
                "Rising RSI levels (near 70) suggesting overhead resistance is imminent",
                "Increased CapEx for data centers putting near-term pressure on FCF yield"
            ]
        },
        marketPulse: "The narrative is dominated by AI-led cloud dominance. Sentiment remains exceptionally strong (80% bullish), driven by positive enterprise feedback on Copilot. Technical breakout signals align with fundamental EPS growth, creating a rare 'defensive growth' setup. Analysts focus on the CapEx requirements, but the price trajectory indicates the market is willing to look past short-term cash flow drag for long-term AI positioning."
    },
    "TSLA": {
        intelligenceCore: {
            analysis: "Tesla is undergoing a brutal 'narrative reset' where fundamental margin contraction (8.2%) is driving an aggressive technical breakdown. Eos notes the stock is testing the $152 yearly low as revenue growth stalls at 3.5%. News of global EV cooling correlates with the 'Death Cross' on the daily chart (50d below 200d MA). However, with RSI at 32 (Oversold), the divergence between bearish sentiment and the data-moat logic (FSD/Robotics) suggests we are reaching a make-or-break fundamental floor.",
            ratiosAnalyzed: ["Operating Margin", "RSI", "EPS Growth"],
            greenFlags: [
                "Historical technical support near $150 providing a potential tactical floor",
                "Oversold RSI levels (32) indicating peak bearishness may be priced in",
                "Unrivaled charging network moat providing high-quality ancillary income"
            ],
            redFlags: [
                "Fundamental margin breakdown (from 15% to 8%) due to EV price wars",
                "Bearish technical trend with Price firmly below key Moving Averages",
                "Negative EPS growth (-40%) creating a valuation vacuum at 42x P/E"
            ]
        },
        marketPulse: "Sentiment is heavily bearish (70% caution), reflecting exhaustion among retail and institutional holders. The news cycle is dominated by CEO distractions and litigation, but Eos highlights that operational production metrics remain on target. The market is ignoring 'units delivered' in favor of 'margin stability,' creating a high-volatility environment where news of Robotaxi unveilings acts as a binary catalyst against a weak technical backdrop."
    }
};

export const MOCK_BRIEFING = `## Intelligence Synthesis: Apple Inc. (AAPL)
*Generated by Eos Strategic Core*

**INTELLIGENCE CORE (AI INSIGHT)**
Eos detection systems highlight a significant divergence between **extraordinary capital efficiency** (ROE at 154.3%) and a **stalling growth engine**. While operations remain world-class, the 2.1% revenue growth ratio confirms a maturity phase that current valuations may not fully support. The correlation between recent Apple Vision Pro demand and long-term hardware turnover suggests that spatial computing is not yet a needle-mover for top-line expansion. 

**MARKET PULSE (NEWS SUMMARY)**
Market sentiment remains cautiously bullish, primarily fueled by 'generative AI' expectations and services momentum, offsetting immediate concerns over iPhone saturation in Asian markets.

**RED FLAGS DETECTED**
- Decelerating revenue growth in Greater China (-13% YoY)
- Increasing pressure on services margins due to EU regulation
`;

export const getChartData = (days: number = 30): ChartDataPoint[] => {
    const data: ChartDataPoint[] = [];
    let price = 175.0;
    const now = new Date("2024-01-31T12:00:00Z");
    for (let i = days; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        // Deterministic illustrative series
        const change = Math.sin(i * 1.7) * 2.5;
        price += change;
        data.push({
            date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
            price: parseFloat(price.toFixed(2))
        });
    }
    return data;
};
