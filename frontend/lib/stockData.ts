import { ApiStockProfile, SecFinancials, SecRatioGroup, StockAnalysis, StockAnalysisMetricGroup } from "./api";
import { RatioGroup, STOCKS, StockProfile } from "./mockData";

const savedAnalyticsBySymbol = new Map(STOCKS.map((stock) => [stock.symbol, stock]));

export function mergeApiStocks(apiStocks: ApiStockProfile[]): StockProfile[] {
    return apiStocks.map((apiStock) => {
        const savedAnalytics = savedAnalyticsBySymbol.get(apiStock.symbol);
        return savedAnalytics
            ? { ...savedAnalytics, ...apiStock }
            : createDynamicStock(apiStock);
    });
}

const pendingGroup = (title: string): RatioGroup => ({
    title,
    score: 0,
    ratios: [],
    insight: "Waiting for synchronized SEC filing data.",
});

export function withoutSavedFundamentals(stock: StockProfile): StockProfile {
    return {
        ...stock,
        ratios: [],
        metricHistory: stock.metricHistory.filter((metric) => metric.metric === "Price"),
        ratioDashboard: {
            profitability: pendingGroup("Profitability"),
            growth: pendingGroup("Growth"),
            financialHealth: pendingGroup("Financial Health"),
            valuation: {
                title: "Valuation",
                score: 0,
                ratios: [],
                insight: "Market-price data is intentionally deferred to the next integration phase.",
            },
        },
        scorecard: {
            ...stock.scorecard,
            growth: 0,
            performance: 0,
            health: 0,
            value: 0,
            overall: 0,
        },
    };
}

export function mergeSecFinancials(stock: StockProfile, financials: SecFinancials): StockProfile {
    const profitability = toRatioGroup(financials.ratio_groups.profitability);
    const growth = toRatioGroup(financials.ratio_groups.growth);
    const financialHealth = toRatioGroup(financials.ratio_groups.financial_health);
    const valuation = toRatioGroup(financials.ratio_groups.valuation);
    const allRatios = [profitability, growth, financialHealth]
        .flatMap((group) => group.ratios);
    const highlightedCodes = new Set([
        "Return on Equity",
        "Net Margin",
        "Revenue Growth (YoY)",
        "EPS Growth (YoY)",
        "Asset Turnover",
        "Inventory Turnover",
    ]);

    const priceHistory = stock.metricHistory.filter((metric) => metric.metric === "Price");
    const metricHistory = financials.metric_history.map((metric) => ({
        metric: metric.metric,
        data: metric.data.map((point) => ({
            period: point.period,
            value: point.value,
            formattedValue: point.formatted_value,
        })),
    }));

    const scores = [profitability.score, growth.score, financialHealth.score];

    return {
        ...stock,
        ratios: allRatios
            .filter((ratio) => highlightedCodes.has(ratio.label))
            .map((ratio) => ({
                label: ratio.label,
                value: ratio.value,
                status: ratio.status,
                category: ratio.label.includes("Growth")
                    ? "Growth"
                    : ratio.label.includes("Turnover")
                        ? "Turnover"
                        : "Performance",
            })),
        metricHistory: [...metricHistory, ...priceHistory],
        ratioDashboard: {
            profitability,
            growth,
            financialHealth,
            valuation,
        },
        scorecard: {
            growth: Math.round(growth.score),
            performance: Math.round(profitability.score),
            health: Math.round(financialHealth.score),
            value: 0,
            overall: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length),
        },
    };
}

export function mergeStockAnalysis(stock: StockProfile, analysis: StockAnalysis): StockProfile {
    const priceHistory = analysis.price_history.length > 0
        ? [{
            metric: "Price",
            data: analysis.price_history.map((point) => ({
                period: point.date,
                value: point.close,
                formattedValue: `$${point.close.toFixed(2)}`,
            })),
        }]
        : stock.metricHistory.filter((metric) => metric.metric === "Price");
    const fundamentalHistory = stock.metricHistory.filter((metric) => metric.metric !== "Price");

    return {
        ...stock,
        metricHistory: [...fundamentalHistory, ...priceHistory],
        technicalAnalysis: {
            trend: toTechnicalGroup(analysis.technical_groups.trend, "Trend"),
            momentum: toTechnicalGroup(analysis.technical_groups.momentum, "Momentum"),
            risk: toTechnicalGroup(analysis.technical_groups.risk, "Risk Profile"),
        },
    };
}

function toRatioGroup(group: SecRatioGroup | undefined): RatioGroup {
    if (!group) return pendingGroup("Unavailable");

    return {
        title: group.title,
        score: group.score,
        insight: group.insight,
        ratios: group.ratios.map((ratio) => ({
            label: ratio.label,
            value: ratio.formatted_value,
            status: ratio.status,
            history: ratio.history.map((point) => ({
                period: `FY ${point.fiscal_year}`,
                value: point.formatted_value,
            })),
            commentary: `${ratio.label}: ${ratio.formatted_value}. Formula: ${ratio.formula}.`,
        })),
    };
}

function createDynamicStock(apiStock: ApiStockProfile): StockProfile {
    const base = STOCKS[0];
    return {
        ...base,
        ...apiStock,
        foundedYear: 0,
        headquarters: "SEC profile pending",
        employees: "SEC profile pending",
        shortDescription: apiStock.description,
        redFlags: [],
        ratios: [],
        incomeStatement: [],
        balanceSheet: [],
        cashFlowStatement: [],
        valuations: [],
        metricHistory: [],
        scorecard: { growth: 0, performance: 0, health: 0, value: 0, overall: 0 },
        ratioDashboard: {
            profitability: pendingGroup("Profitability"),
            growth: pendingGroup("Growth"),
            financialHealth: pendingGroup("Financial Health"),
            valuation: {
                title: "Valuation",
                score: 0,
                ratios: [],
                insight: "Market-price data is required for valuation metrics.",
            },
        },
        technicalAnalysis: {
            trend: pendingMarketGroup("Trend"),
            momentum: pendingMarketGroup("Momentum"),
            risk: pendingMarketGroup("Risk"),
        },
    };
}

function pendingMarketGroup(title: string): RatioGroup {
    return {
        title,
        score: 0,
        ratios: [],
        insight: "Market-price history is not connected yet.",
    };
}

function toTechnicalGroup(group: StockAnalysisMetricGroup | undefined, title: string): RatioGroup {
    if (!group) return pendingMarketGroup(title);
    return {
        title: group.title,
        score: group.score,
        insight: group.insight,
        ratios: group.metrics.map((metric) => ({
            label: metric.label,
            value: metric.formatted_value,
            status: metric.status,
            commentary: `${metric.label}: ${metric.formatted_value}. Formula: ${metric.formula}.`,
        })),
    };
}
