import { StockProfile } from "../../lib/mockData";
import { Chart } from "./Chart";
import { AIBriefing } from "./AIBriefing";
import { StatsCard } from "../StatsCard";
import { motion } from "framer-motion";

interface OverviewProps {
    stock: StockProfile;
}

export function Overview({ stock }: OverviewProps) {
    return (
        <div className="space-y-8 pb-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content: Chart & AI Briefing */}
                <div className="lg:col-span-2 space-y-8">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white dark:bg-zinc-900/50 p-8 rounded-3xl border border-zinc-100 dark:border-zinc-800 shadow-sm"
                    >
                        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                            <span className="w-1.5 h-6 bg-purple-600 rounded-full"></span>
                            Performance
                        </h3>
                        <div className="h-[350px]">
                            <Chart stock={stock} hideHeader />
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10 pt-8 border-t border-zinc-100 dark:border-zinc-800">
                            <Metric label="Market Cap" value={stock.marketCap} />
                            <Metric label="P/E Ratio" value={stock.peRatio} />
                            <Metric label="52W High" value={stock.high52Week} isHigh />
                            <Metric label="52W Low" value={stock.low52Week} isLow />
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <AIBriefing stock={stock} />
                    </motion.div>
                </div>

                {/* Sidebar: Fancy Stats & Sentiment */}
                <div className="space-y-4">
                    <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] px-2 mb-4">Market Sentiment</h3>
                    <StatsCard
                        label="AI Sentiment"
                        value="Strongly Bullish"
                        description="82% positive news momentum"
                        type="sentiment"
                        trend="up"
                    />
                    <StatsCard
                        label="Technical Analysis"
                        value="Neutral"
                        description="RSI at 54.2 - No clear trend"
                        type="technical"
                    />
                    <StatsCard
                        label="Analyst Consensus"
                        value="Moderate Buy"
                        description="Based on 42 institutional ratings"
                        type="market"
                        trend="up"
                    />

                    <div className="mt-8 p-6 rounded-[2rem] bg-gradient-to-br from-purple-600 to-indigo-700 text-white shadow-xl relative overflow-hidden group">
                        <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
                        <h4 className="font-bold mb-3 flex items-center gap-2">
                            Pro Insight
                        </h4>
                        <p className="text-xs text-purple-50/90 leading-relaxed font-medium">
                            {stock.symbol} is showing unusual call option activity. Institutional players are positioning for a breakout above psychological resistance.
                        </p>
                    </div>
                </div>
            </div>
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
