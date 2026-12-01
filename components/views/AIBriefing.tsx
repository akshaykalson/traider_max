import { StockProfile, MetricHistory, HistoricalDataPoint, RatioGroup } from "../../lib/mockData";
import {
    Activity,
    TrendingUp,
    BarChart3,
    Zap,
    DollarSign,
    PieChart,
    ArrowUpRight,
    ChevronRight,
    LineChart as LineChartIcon,
    Table as TableIcon,
    X,
    Minus,
    Plus,
    Trophy,
    ShieldCheck,
    Coins
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../../lib/utils";

type AnalysisType = "fundamental" | "technical";

export function AIBriefing({ stock }: { stock: StockProfile }) {
    const [analysisType, setAnalysisType] = useState<AnalysisType>("fundamental");
    const [selectedMetric, setSelectedMetric] = useState<string | null>(null);

    const history = stock.metricHistory.find(h => h.metric === selectedMetric);

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            {/* Main Switcher */}
            <div className="flex p-1.5 bg-zinc-100 dark:bg-zinc-900 rounded-[2rem] w-fit mx-auto md:mx-0 shadow-inner">
                <button
                    onClick={() => setAnalysisType("fundamental")}
                    className={cn(
                        "flex items-center gap-2 px-3 sm:px-8 py-3 rounded-[1.5rem] text-xs font-black uppercase tracking-widest transition-all",
                        analysisType === "fundamental"
                            ? "bg-white dark:bg-zinc-800 text-purple-600 dark:text-purple-400 shadow-sm"
                            : "text-zinc-500 hover:text-zinc-700"
                    )}
                >
                    <PieChart className="w-4 h-4" />
                    Fundamental
                </button>
                <button
                    onClick={() => setAnalysisType("technical")}
                    className={cn(
                        "flex items-center gap-2 px-3 sm:px-8 py-3 rounded-[1.5rem] text-xs font-black uppercase tracking-widest transition-all",
                        analysisType === "technical"
                            ? "bg-white dark:bg-zinc-800 text-purple-600 dark:text-purple-400 shadow-sm"
                            : "text-zinc-500 hover:text-zinc-700"
                    )}
                >
                    <Activity className="w-4 h-4" />
                    Technical
                </button>
            </div>

            <AnimatePresence mode="wait">
                {analysisType === "fundamental" ? (
                    <motion.div
                        key="fundamental"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="space-y-10"
                    >
                        {/* Section 1: Financial Snapshots */}
                        <section className="space-y-6">
                            <div className="flex items-center gap-3">
                                <span className="w-1.5 h-6 bg-purple-600 rounded-full"></span>
                                <h3 className="text-xl font-bold tracking-tight">Financial Snapshots</h3>
                            </div>

                            {/* Metric Cards Grid */}
                            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                {stock.metricHistory.filter((m) => m.metric !== "Price").map((m) => {
                                    const isSelected = selectedMetric === m.metric;
                                    const latestValue = m.data[m.data.length - 1].formattedValue;

                                    return (
                                        <button
                                            key={m.metric}
                                            onClick={() => setSelectedMetric(isSelected ? null : m.metric)}
                                            className={cn(
                                                "p-6 rounded-[2rem] border transition-all text-left relative overflow-hidden group",
                                                isSelected
                                                    ? "bg-purple-600 border-purple-600 shadow-lg shadow-purple-500/20"
                                                    : "bg-white dark:bg-zinc-900 border-zinc-100 dark:border-zinc-800 hover:border-purple-300 dark:hover:border-purple-900"
                                            )}
                                        >
                                            <p className={cn(
                                                "text-[9px] font-black uppercase tracking-thicker mb-1",
                                                isSelected ? "text-purple-100" : "text-zinc-400"
                                            )}>
                                                {m.metric}
                                            </p>
                                            <p className={cn(
                                                "text-xl font-black",
                                                isSelected ? "text-white" : "text-zinc-900 dark:text-zinc-100"
                                            )}>
                                                {latestValue}
                                            </p>
                                            <div className={cn(
                                                "mt-3 h-1 w-8 rounded-full transition-all flex items-center gap-1",
                                                isSelected ? "bg-white" : "bg-purple-500/20 group-hover:w-12 group-hover:bg-purple-500"
                                            )}>
                                            </div>
                                            {isSelected && (
                                                <X className="absolute top-4 right-4 w-3 h-3 text-purple-100" />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Trajectory Display */}
                            <AnimatePresence>
                                {selectedMetric && history && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="bg-white dark:bg-zinc-900/50 rounded-[2.5rem] border border-zinc-100 dark:border-zinc-800 shadow-sm overflow-hidden"
                                    >
                                        <div className="p-8 md:p-10 space-y-10">
                                            <div className="flex items-center justify-between">
                                                <div className="space-y-1">
                                                    <h4 className="text-sm font-black text-zinc-400 uppercase tracking-[0.2em]">{selectedMetric} Trajectory</h4>
                                                    <p className="text-2xl font-black text-zinc-900 dark:text-zinc-100">
                                                        {history.data[history.data.length - 1].formattedValue} {selectedMetric}
                                                    </p>
                                                </div>
                                                <div className="flex gap-2 items-center">
                                                    <div className="px-4 py-2 bg-green-500/10 text-green-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-green-500/20">
                                                        +{((history.data[history.data.length - 1].value / history.data[0].value - 1) * 100).toFixed(1)}% Period Growth
                                                    </div>
                                                    <button
                                                        onClick={() => setSelectedMetric(null)}
                                                        className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                                                    >
                                                        <Minus className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Simplified Line Chart Representation */}
                                            <div className="h-[300px] w-full mt-6 relative flex items-end justify-between px-4 pb-12 pt-8 border-b border-zinc-100 dark:border-zinc-800">
                                                {/* Grid lines */}
                                                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
                                                    {[...Array(4)].map((_, i) => (
                                                        <div key={i} className="border-t border-zinc-500 w-full"></div>
                                                    ))}
                                                </div>

                                                {history.data.map((point, i) => {
                                                    const maxVal = Math.max(...history.data.map(d => d.value));
                                                    const minVal = Math.min(...history.data.map(d => d.value));
                                                    const height = ((point.value - minVal * 0.8) / (maxVal * 1.2 - minVal * 0.8)) * 100;

                                                    return (
                                                        <div key={point.period} className="flex flex-col items-center gap-4 relative z-10 w-full group">
                                                            <motion.div
                                                                initial={{ height: 0 }}
                                                                animate={{ height: `${height}%` }}
                                                                className="w-2 md:w-4 bg-gradient-to-t from-purple-600 to-purple-400 rounded-full shadow-lg shadow-purple-500/20 group-hover:scale-125 transition-transform cursor-pointer"
                                                            />
                                                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-tighter absolute -bottom-8">
                                                                {point.period}
                                                            </span>
                                                            <div className="absolute -top-8 bg-zinc-900 text-white px-2 py-1 rounded text-[8px] font-black opacity-0 group-hover:opacity-100 transition-opacity">
                                                                {point.formattedValue}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            {/* Data Table */}
                                            <div className="mt-12 overflow-hidden rounded-3xl border border-zinc-100 dark:border-zinc-800">
                                                <table className="w-full text-left">
                                                    <thead>
                                                        <tr className="bg-zinc-50 dark:bg-black/20">
                                                            <th className="px-6 py-4 text-[10px] font-black text-zinc-400 uppercase tracking-widest">Period</th>
                                                            <th className="px-6 py-4 text-[10px] font-black text-zinc-400 uppercase tracking-widest">Value</th>
                                                            <th className="px-6 py-4 text-[10px] font-black text-zinc-400 uppercase tracking-widest">Growth</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                                                        {history.data.map((point, i) => {
                                                            const prevPoint = history.data[i - 1];
                                                            const growth = prevPoint ? ((point.value / prevPoint.value - 1) * 100) : 0;

                                                            return (
                                                                <tr key={point.period} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                                                                    <td className="px-6 py-4 text-xs font-black text-zinc-900 dark:text-zinc-100">{point.period}</td>
                                                                    <td className="px-6 py-4 text-xs font-black text-zinc-900 dark:text-zinc-100">{point.formattedValue}</td>
                                                                    <td className="px-6 py-4">
                                                                        {i === 0 ? (
                                                                            <span className="text-xs font-bold text-zinc-400">-</span>
                                                                        ) : (
                                                                            <span className={cn(
                                                                                "text-xs font-black",
                                                                                growth >= 0 ? "text-green-500" : "text-red-500"
                                                                            )}>
                                                                                {growth >= 0 ? "+" : ""}{growth.toFixed(1)}%
                                                                            </span>
                                                                        )}
                                                                    </td>
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </section>

                        {/* Section 2: Ratio Dashboard */}
                        <section className="space-y-8 pb-10">
                            <div className="flex items-center gap-3">
                                <span className="w-1.5 h-6 bg-purple-600 rounded-full"></span>
                                <h3 className="text-xl font-bold tracking-tight">Ratio Dashboard</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <RatioCategoryCard
                                    group={stock.ratioDashboard.profitability}
                                    icon={<Trophy className="w-5 h-5 text-amber-500" />}
                                />
                                <RatioCategoryCard
                                    group={stock.ratioDashboard.growth}
                                    icon={<TrendingUp className="w-5 h-5 text-blue-500" />}
                                />
                                <RatioCategoryCard
                                    group={stock.ratioDashboard.financialHealth}
                                    icon={<ShieldCheck className="w-5 h-5 text-green-500" />}
                                />
                                <RatioCategoryCard
                                    group={stock.ratioDashboard.valuation}
                                    icon={<Coins className="w-5 h-5 text-purple-500" />}
                                />
                            </div>
                        </section>
                    </motion.div>
                ) : (
                    <motion.div
                        key="technical"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-10"
                    >
                        {/* Section 1: Price Context */}
                        <section className="space-y-6">
                            <div className="flex items-center gap-3">
                                <span className="w-1.5 h-6 bg-purple-600 rounded-full"></span>
                                <h3 className="text-xl font-bold tracking-tight">Price Context</h3>
                            </div>

                            <div className="bg-white dark:bg-zinc-900/50 rounded-[2.5rem] border border-zinc-100 dark:border-zinc-800 shadow-sm overflow-hidden">
                                <div className="p-8 md:p-10 space-y-10">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-1">
                                            <h4 className="text-sm font-black text-zinc-400 uppercase tracking-[0.2em]">Sample Price Trajectory</h4>
                                            <p className="text-3xl font-black text-zinc-900 dark:text-zinc-100">
                                                ${stock.price.toFixed(2)} <span className={cn(
                                                    "text-sm font-bold ml-2",
                                                    stock.change >= 0 ? "text-green-500" : "text-red-500"
                                                )}>
                                                    {stock.change >= 0 ? "+" : ""}{stock.change.toFixed(2)} ({stock.changePercent.toFixed(2)}%)
                                                </span>
                                            </p>
                                        </div>
                                        <div className="flex gap-2 items-center">
                                            <div className="px-4 py-2 bg-purple-500/10 text-purple-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-purple-500/20">
                                                Technical Overview
                                            </div>
                                        </div>
                                    </div>

                                    {/* Price Chart Representation */}
                                    <div className="h-[250px] w-full mt-6 relative flex items-end justify-between px-4 pb-12 pt-8 border-b border-zinc-100 dark:border-zinc-800">
                                        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
                                            {[...Array(4)].map((_, i) => (
                                                <div key={i} className="border-t border-zinc-500 w-full"></div>
                                            ))}
                                        </div>

                                        {(() => {
                                            const priceHistory = stock.metricHistory.find(m => m.metric === "Price")?.data || [];
                                            const prices = priceHistory.map(p => p.value);
                                            const minPrice = Math.min(...prices) * 0.95;
                                            const maxPrice = Math.max(...prices) * 1.05;
                                            const range = maxPrice - minPrice;

                                            return priceHistory.map((point, i) => {
                                                const height = ((point.value - minPrice) / range) * 100;
                                                return (
                                                    <div key={i} className="flex flex-col items-center gap-4 relative z-10 w-full group">
                                                        <motion.div
                                                            initial={{ height: 0 }}
                                                            animate={{ height: `${Math.max(10, height)}%` }}
                                                            className="w-1.5 md:w-3 bg-gradient-to-t from-zinc-300 to-zinc-200 dark:from-zinc-700 dark:to-zinc-600 rounded-full group-hover:from-purple-600 group-hover:to-purple-400 transition-all cursor-pointer"
                                                        />
                                                        <span className="absolute -bottom-6 text-[8px] font-black text-zinc-400 uppercase tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity">
                                                            {point.period}
                                                        </span>
                                                    </div>
                                                );
                                            });
                                        })()}
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Section 2: Technical Dashboard */}
                        <section className="space-y-8 pb-10">
                            <div className="flex items-center gap-3">
                                <span className="w-1.5 h-6 bg-purple-600 rounded-full"></span>
                                <h3 className="text-xl font-bold tracking-tight">Technical Indicators</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <RatioCategoryCard
                                    group={stock.technicalAnalysis.trend}
                                    icon={<BarChart3 className="w-5 h-5 text-blue-500" />}
                                />
                                <RatioCategoryCard
                                    group={stock.technicalAnalysis.momentum}
                                    icon={<Zap className="w-5 h-5 text-amber-500" />}
                                />
                                <RatioCategoryCard
                                    group={stock.technicalAnalysis.risk}
                                    icon={<ShieldCheck className="w-5 h-5 text-red-500" />}
                                />
                            </div>
                        </section>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function RatioCategoryCard({ group, icon }: { group: RatioGroup; icon: React.ReactNode }) {
    const [expandedRatio, setExpandedRatio] = useState<string | null>(null);

    return (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-[2.5rem] p-8 space-y-6 shadow-sm hover:shadow-md transition-shadow group flex flex-col h-full min-h-[520px]">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded-2xl group-hover:scale-110 transition-transform">
                        {icon}
                    </div>
                    <h4 className="font-black text-sm uppercase tracking-widest text-zinc-400">{group.title}</h4>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-2xl font-black text-zinc-900 dark:text-zinc-100">{group.score}</span>
                    <span className="text-[8px] font-black text-zinc-400 uppercase tracking-tighter">Score / 10</span>
                </div>
            </div>

            <div className="space-y-2 flex-grow">
                {group.ratios.map((ratio) => {
                    const isExpanded = expandedRatio === ratio.label;
                    return (
                        <div key={ratio.label} className="space-y-2">
                            <button
                                onClick={() => setExpandedRatio(isExpanded ? null : ratio.label)}
                                className={cn(
                                    "flex items-center justify-between w-full group/item p-2 -mx-2 rounded-xl transition-colors",
                                    isExpanded ? "bg-zinc-100 dark:bg-zinc-800" : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                                )}
                            >
                                <span className={cn(
                                    "text-xs font-bold transition-colors",
                                    isExpanded ? "text-zinc-900 dark:text-zinc-100" : "text-zinc-500 dark:text-zinc-400 group-hover/item:text-zinc-900 dark:group-hover/item:text-zinc-100"
                                )}>
                                    {ratio.label}
                                </span>
                                <div className="flex items-center gap-2">
                                    <span className={cn(
                                        "text-xs font-black",
                                        ratio.status === "good" ? "text-green-500" :
                                            ratio.status === "bad" ? "text-red-500" : "text-zinc-900 dark:text-zinc-100"
                                    )}>
                                        {ratio.value}
                                    </span>
                                    {isExpanded ? (
                                        <Minus className="w-3 h-3 text-zinc-400" />
                                    ) : (
                                        <Plus className="w-3 h-3 text-zinc-300 opacity-0 group-hover/item:opacity-100 transition-opacity" />
                                    )}
                                </div>
                            </button>

                            <AnimatePresence>
                                {isExpanded && ratio.history && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="overflow-hidden"
                                    >
                                        <div className="bg-zinc-50 dark:bg-zinc-800/30 rounded-xl p-3 border border-zinc-100 dark:border-zinc-800/50">
                                            <table className="w-full text-[10px] border-collapse">
                                                <thead>
                                                    <tr className="border-b border-zinc-200 dark:border-zinc-700">
                                                        <th className="text-left py-1 text-zinc-400 font-black uppercase">Period</th>
                                                        <th className="text-right py-1 text-zinc-400 font-black uppercase">Value</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {ratio.history.map((h) => (
                                                        <tr key={h.period} className="border-b border-zinc-100/50 dark:border-zinc-700/30 last:border-0">
                                                            <td className="py-1.5 font-bold text-zinc-600 dark:text-zinc-400">{h.period}</td>
                                                            <td className="py-1.5 font-black text-right text-zinc-900 dark:text-zinc-100">{h.value}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    );
                })}
            </div>

            {/* Eos Insight Section */}
            {group.insight && (
                <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/50">
                    <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl p-4 space-y-2">
                        <div className="flex items-center gap-2">
                            <Zap className="w-3 h-3 text-purple-500" />
                            <span className="text-[10px] font-black uppercase tracking-tighter text-purple-500/80">Eos Insight</span>
                        </div>
                        <p className="text-[11px] font-medium leading-relaxed text-zinc-600 dark:text-zinc-400 text-pretty">
                            {group.insight}
                        </p>
                    </div>
                </div>
            )}

            {/* Visual Score Bar */}
            <div className="pt-2">
                <div className="h-1.5 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${group.score * 10}%` }}
                        className={cn(
                            "h-full rounded-full",
                            group.score >= 8 ? "bg-green-500" :
                                group.score >= 6 ? "bg-purple-500" : "bg-amber-500"
                        )}
                    />
                </div>
            </div>
        </div>
    );
}
