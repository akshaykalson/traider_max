import { AIInsight, StockProfile } from "../../lib/mockData";
import { Chart } from "./Chart";
import { motion, AnimatePresence } from "framer-motion";
import { Newspaper, ChevronDown, ChevronUp, Link as LinkIcon, Activity, Target } from "lucide-react";
import { useState, useMemo } from "react";
import { cn } from "../../lib/utils";
import { CompanyNewsResponse, StockAnalysis } from "../../lib/api";

interface OverviewProps {
    stock: StockProfile;
    analysis?: StockAnalysis | null;
    isAnalysisLoading?: boolean;
    analysisError?: string | null;
    news?: CompanyNewsResponse | null;
}

export function Overview({ stock, analysis, isAnalysisLoading, analysisError, news }: OverviewProps) {
    const [showSources, setShowSources] = useState(false);
    const insight = useMemo<AIInsight>(() => analysis
        ? {
            intelligenceCore: {
                analysis: analysis.report.summary,
                ratiosAnalyzed: [],
                greenFlags: analysis.report.green_flags,
                redFlags: analysis.report.red_flags,
            },
            marketPulse: analysis.report.market_pulse,
        }
        : dynamicInsight(stock), [analysis, stock]);
    const hasMarketData = stock.marketDataStatus !== "pending";
    const sources = analysis
        ? analysis.citations.filter((source) => analysis.report.citation_ids.includes(source.citation_id))
        : [];

    const greenFlags = insight.intelligenceCore.greenFlags;
    const redFlags = insight.intelligenceCore.redFlags;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 pb-24">
            {/* Main Content Column */}
            <div className="lg:col-span-3 space-y-12">
                {/* Performance Section */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white dark:bg-zinc-900/50 p-8 rounded-3xl border border-zinc-100 dark:border-zinc-800 shadow-sm"
                >
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                        <span className="w-1.5 h-6 bg-purple-600 rounded-full"></span>
                        Performance
                    </h3>
                    {hasMarketData ? (
                        <>
                            <div className="h-[400px]">
                                <Chart stock={stock} hideHeader />
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10 pt-8 border-t border-zinc-100 dark:border-zinc-800">
                                <Metric label="Market Cap" value={stock.marketCap} />
                                <Metric label="P/E Ratio" value={stock.peRatio} />
                                <Metric label="52W High" value={stock.high52Week} isHigh />
                                <Metric label="52W Low" value={stock.low52Week} isLow />
                            </div>
                        </>
                    ) : (
                        <div className="flex min-h-64 items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-8 text-center dark:border-zinc-700 dark:bg-zinc-900">
                            <div>
                                <p className="font-bold text-zinc-800 dark:text-zinc-100">Market-price data is not connected</p>
                                <p className="mt-2 max-w-md text-sm text-zinc-500">
                                    SEC filings and financial ratios are available now. Price charts, valuation, and technical indicators arrive with the market-data provider.
                                </p>
                            </div>
                        </div>
                    )}
                </motion.div>

                {/* Eos Sample Report */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="space-y-8"
                >
                    <div className="bg-white dark:bg-zinc-900/50 rounded-[2.5rem] border border-zinc-100 dark:border-zinc-800 shadow-sm overflow-hidden ring-1 ring-purple-100 dark:ring-purple-900/10">
                        <div className="p-8 md:p-10 space-y-8">
                            <div>
                                <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 mb-2">Eos Sample Report</h2>
                                <p className="text-[10px] uppercase tracking-[0.3em] text-purple-500 font-bold">Preset report · Illustrative sample data</p>
                                {isAnalysisLoading && <p className="mt-2 text-xs text-zinc-400">Running local tools and retrieval...</p>}
                                {analysisError && <p className="mt-2 text-xs text-amber-600">Local analysis unavailable: {analysisError}</p>}
                            </div>

                            <div className="text-lg md:text-xl font-medium leading-relaxed text-zinc-700 dark:text-zinc-300 italic font-serif">
                                {insight.intelligenceCore.analysis}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Green Flags */}
                                <div className="p-6 bg-green-500/5 dark:bg-green-500/10 rounded-3xl border border-green-500/20">
                                    <h4 className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-green-600 mb-4">
                                        <span className="w-2 h-2 rounded-full bg-green-500" />
                                        Green Flags
                                    </h4>
                                    <ul className="space-y-3">
                                        {greenFlags.map((flag, i) => (
                                            <li key={i} className="text-xs font-semibold text-green-800 dark:text-green-300/80 leading-relaxed">
                                                {flag}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {/* Red Flags */}
                                <div className="p-6 bg-red-500/5 dark:bg-red-500/10 rounded-3xl border border-red-500/20">
                                    <h4 className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-red-600 mb-4">
                                        <span className="w-2 h-2 rounded-full bg-red-500" />
                                        Red Flags
                                    </h4>
                                    <ul className="space-y-3">
                                        {redFlags.map((flag, i) => (
                                            <li key={i} className="text-xs font-semibold text-red-800 dark:text-red-300/80 leading-relaxed">
                                                {flag}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Market Pulse Section */}
                    <div className="bg-white dark:bg-zinc-900/50 p-8 md:p-10 rounded-[2.5rem] border border-zinc-100 dark:border-zinc-800 shadow-sm relative overflow-hidden">
                        <div className="space-y-6">
                            <h3 className="text-xl font-bold flex items-center gap-2">
                                <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span>
                                Market Pulse
                            </h3>
                            <div className="text-base md:text-lg leading-relaxed text-zinc-600 dark:text-zinc-400 font-medium">
                                {insight.marketPulse}
                            </div>

                            {/* Sources Toggle Button */}
                            <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800/50 mt-8">
                                <button
                                    onClick={() => setShowSources(!showSources)}
                                    className="flex items-center gap-2 px-6 py-3 bg-zinc-900 dark:bg-white text-white dark:text-black rounded-full text-xs font-black uppercase tracking-widest hover:scale-105 transition-transform shadow-lg shadow-purple-500/10"
                                >
                                    <Newspaper className="w-4 h-4" />
                                    {showSources ? "Hide Sample Details" : "About This Sample"}
                                    {showSources ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                </button>
                            </div>

                            <AnimatePresence>
                                {showSources && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="overflow-hidden"
                                    >
                                        <div className="pt-8 space-y-4 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                                            <div className="grid grid-cols-1 gap-4">
                                                {sources.map((news) => (
                                                    <div
                                                        key={news.citation_id}
                                                        className="p-6 bg-zinc-50 dark:bg-zinc-800/50 rounded-3xl border border-zinc-100 dark:border-zinc-700/50 group hover:border-purple-500/30 transition-colors"
                                                    >
                                                        <div className="flex justify-between items-start gap-4">
                                                            <div className="space-y-2">
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-[10px] font-black text-purple-500 uppercase tracking-widest">SEC EDGAR</span>
                                                                    <span className="text-[10px] text-zinc-400 font-bold">•</span>
                                                                    <span className="text-[10px] text-zinc-400 font-bold">FY {news.fiscal_year}</span>
                                                                </div>
                                                                <h5 className="font-bold text-zinc-900 dark:text-zinc-100 leading-snug group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                                                                    {news.section_title}
                                                                </h5>
                                                                <p className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2">
                                                                    {news.excerpt}
                                                                </p>
                                                            </div>
                                                            <a
                                                                href={news.source_url}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="p-3 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-zinc-400 hover:text-purple-500 hover:border-purple-500/50 transition-all"
                                                            >
                                                                <LinkIcon className="w-4 h-4" />
                                                            </a>
                                                        </div>
                                                    </div>
                                                ))}
                                                {sources.length === 0 && (
                                                    <p className="text-sm text-zinc-500">This preset report uses the original illustrative demo dataset. No live news, SEC retrieval, or AI generation runs in this demo.</p>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </motion.section>

                {news && news.items.length > 0 && (
                    <section className="space-y-4">
                        <div className="flex items-center gap-2">
                            <Newspaper className="h-5 w-5 text-purple-600" />
                            <h3 className="text-lg font-bold">News and SEC events</h3>
                        </div>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            {news.items.slice(0, 6).map((item) => (
                                <a
                                    key={`${item.kind}-${item.url}`}
                                    href={item.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="rounded-lg border border-zinc-200 bg-white p-5 hover:border-purple-400 dark:border-zinc-800 dark:bg-zinc-900"
                                >
                                    <div className="flex items-center justify-between gap-3 text-[10px] font-bold uppercase text-zinc-400">
                                        <span>{item.kind === "sec_event" ? "SEC 8-K" : item.source_domain || item.provider}</span>
                                        <span>{new Date(item.published_at).toLocaleDateString()}</span>
                                    </div>
                                    <p className="mt-3 text-sm font-bold leading-snug">{item.title}</p>
                                </a>
                            ))}
                        </div>
                    </section>
                )}
            </div>

            {/* Sidebar Column */}
            <aside className="space-y-6">
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-8 rounded-[2.5rem] bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-sm space-y-10"
                >
                    {/* Section 1: Company Basics */}
                    <section className="space-y-6">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="w-1 h-3 bg-purple-500 rounded-full"></span>
                            <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em]">Company Snapshot</h4>
                        </div>

                        <div className="space-y-4 text-sm font-medium">
                            <SnapshotItem label="Name" value={`${stock.name} (${stock.symbol})`} />
                            <SnapshotItem label="Exchange" value={stock.exchange} />
                            <SnapshotItem label="Sector" value={stock.sector} />
                            <SnapshotItem label="Founded" value={stock.foundedYear.toString()} />
                            <SnapshotItem label="Headquarters" value={stock.headquarters} />
                            <SnapshotItem label="Employees" value={stock.employees} />
                        </div>
                    </section>

                    {/* Section 2: Business Description */}
                    <section className="space-y-4">
                        <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em]">Business Core</h4>
                        <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 font-semibold italic">
                            &ldquo;{stock.shortDescription}&rdquo;
                        </p>
                    </section>

                    {/* Section 4: Intelligence Scorecard */}
                    <section className="space-y-6 pt-6 border-t border-zinc-100 dark:border-zinc-800">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="w-1 h-3 bg-blue-500 rounded-full"></span>
                            <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em]">EOS Intelligence Scorecard</h4>
                        </div>

                        <div className="space-y-6">
                            {/* Fundamental Scores */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <Activity className="w-3 h-3 text-purple-500" />
                                    <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Fundamental Analysis</span>
                                </div>
                                <div className="grid grid-cols-1 gap-2">
                                    <ScoreItem label="Profitability" score={stock.ratioDashboard.profitability.score} />
                                    <ScoreItem label="Growth" score={stock.ratioDashboard.growth.score} />
                                    <ScoreItem label="Health" score={stock.ratioDashboard.financialHealth.score} />
                                    <ScoreItem label="Valuation" score={stock.ratioDashboard.valuation.score} />
                                </div>
                            </div>

                            {/* Technical Scores */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <Target className="w-3 h-3 text-blue-500" />
                                    <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Technical Indicators</span>
                                </div>
                                <div className="grid grid-cols-1 gap-2">
                                    <ScoreItem label="Trend" score={stock.technicalAnalysis.trend.score} />
                                    <ScoreItem label="Momentum" score={stock.technicalAnalysis.momentum.score} />
                                    <ScoreItem label="Risk Profile" score={stock.technicalAnalysis.risk.score} />
                                </div>
                            </div>
                        </div>
                    </section>
                </motion.div>
            </aside>
        </div>
    );
}

function ScoreItem({ label, score }: { label: string; score: number }) {
    return (
        <div className="flex justify-between items-center p-3 bg-zinc-50 dark:bg-black/20 rounded-xl border border-zinc-100 dark:border-white/5">
            <span className="text-[10px] font-bold text-zinc-500">{label}</span>
            <div className="flex items-center gap-2">
                <div className="w-12 h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${score * 10}%` }}
                        className={cn(
                            "h-full rounded-full",
                            score >= 8 ? "bg-green-500" : score >= 5 ? "bg-amber-500" : "bg-red-500"
                        )}
                    />
                </div>
                <span className="text-[10px] font-black text-zinc-900 dark:text-zinc-100">{score.toFixed(1)}</span>
            </div>
        </div>
    );
}

function SnapshotItem({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex justify-between items-baseline py-1.5 border-b border-zinc-50 dark:border-zinc-800/50 last:border-0">
            <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">{label}</span>
            <span className="text-xs text-zinc-900 dark:text-zinc-100 font-black text-right max-w-[150px] truncate">{value}</span>
        </div>
    );
}

function Metric({ label, value, isHigh, isLow }: { label: string; value: string; isHigh?: boolean; isLow?: boolean }) {
    return (
        <div>
            <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider mb-1.5">{label}</p>
            <p className={`font-bold text-base ${isHigh ? "text-green-500" : isLow ? "text-red-500" : "text-zinc-900 dark:text-zinc-100"}`}>
                {value}
            </p>
        </div>
    );
}

function dynamicInsight(stock: StockProfile): AIInsight {
    return {
        intelligenceCore: {
            analysis: `${stock.name} has been added through the SEC ticker catalogue. Its filing-derived statements and ratios are available in the Financial Data and Analysis views; an LLM-generated narrative has not been produced yet.`,
            ratiosAnalyzed: [],
            greenFlags: [],
            redFlags: [],
        },
        marketPulse: "Market-price and news data are intentionally pending until their provider integrations are completed.",
    };
}
