import { StockProfile } from "../../lib/mockData";

export function Financials({ stock }: { stock: StockProfile }) {
    const incomeStatement = stock.incomeStatement || [];
    const balanceSheet = stock.balanceSheet || [];
    const cashFlow = stock.cashFlowStatement || [];

    return (
        <div className="space-y-12 pb-24 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Valuations Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {stock.valuations.map((val, i) => (
                    <div key={i} className="bg-white dark:bg-zinc-900/50 p-6 rounded-3xl border border-zinc-100 dark:border-zinc-800 shadow-sm transition-all hover:ring-1 hover:ring-purple-500/30 group">
                        <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-4 group-hover:text-purple-500 transition-colors">{val.method}</p>
                        <div className="flex items-baseline gap-2 mb-2">
                            <h4 className="text-2xl font-black text-zinc-900 dark:text-zinc-100">{val.value}</h4>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${val.status === "Undervalued" ? "bg-green-500/10 text-green-500" :
                                    val.status === "Overvalued" ? "bg-red-500/10 text-red-500" : "bg-amber-500/10 text-amber-500"
                                }`}>
                                {val.status}
                            </span>
                        </div>
                        <p className="text-[11px] text-zinc-500 leading-relaxed italic">
                            {val.description}
                        </p>
                    </div>
                ))}
            </div>

            <FinancialTable
                title="Income Statement"
                subtitle="All values in USD (Billions) - Core P&L Metrics"
                data={incomeStatement}
            />
            <FinancialTable
                title="Balance Sheet"
                subtitle="Quarterly Asset & Liability Overview"
                data={balanceSheet}
            />
            <FinancialTable
                title="Cash Flow Statement"
                subtitle="Operating, Investing, and Free Cash Flow Tracking"
                data={cashFlow}
            />

            {/* Comprehensive Ratios Grid */}
            <div className="bg-zinc-900 text-white p-10 rounded-[3rem] border border-white/5 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-10 opacity-10 pointer-events-none">
                    <Activity className="w-32 h-32" />
                </div>
                <h3 className="text-xl font-bold mb-8">Eos Expanded Fundamentals</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
                    {stock.ratios.map((ratio, i) => (
                        <div key={i} className="space-y-1">
                            <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">{ratio.label}</p>
                            <p className={`text-lg font-black ${ratio.status === "good" ? "text-green-500" : ratio.status === "bad" ? "text-red-500" : "text-amber-500"
                                }`}>{ratio.value}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

import { Activity } from "lucide-react";

function FinancialTable({ title, subtitle, data }: { title: string; subtitle: string; data: any[] }) {
    return (
        <div className="bg-white dark:bg-zinc-900/50 rounded-3xl border border-zinc-100 dark:border-zinc-800 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-zinc-100 dark:border-zinc-800">
                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{title}</h3>
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest mt-1 font-bold">{subtitle}</p>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-zinc-50 dark:bg-zinc-800/50">
                            <th className="p-5 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Metric</th>
                            <th className="p-5 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Q1 2024</th>
                            <th className="p-5 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Q2 2024</th>
                            <th className="p-5 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Q3 2024</th>
                            <th className="p-5 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Q4 2024</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                        {data.map((row) => (
                            <tr key={row.label} className="hover:bg-zinc-100/50 dark:hover:bg-zinc-800/30 transition-colors">
                                <td className="p-5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{row.label}</td>
                                <td className="p-5 text-sm font-mono text-zinc-600 dark:text-zinc-400">{row.q1}</td>
                                <td className="p-5 text-sm font-mono text-zinc-600 dark:text-zinc-400">{row.q2}</td>
                                <td className="p-5 text-sm font-mono text-zinc-600 dark:text-zinc-400">{row.q3}</td>
                                <td className="p-5 text-sm font-mono text-zinc-600 dark:text-zinc-400">{row.q4}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
