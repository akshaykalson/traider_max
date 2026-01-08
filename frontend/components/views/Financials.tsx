import { StockProfile } from "../../lib/mockData";

export function Financials({ stock }: { stock: StockProfile }) {
    const incomeStatement = [
        { label: "Total Revenue", q1: "94.8B", q2: "81.6B", q3: "90.1B", q4: "119.5B" },
        { label: "Cost of Revenue", q1: "51.3B", q2: "44.7B", q3: "50.1B", q4: "66.1B" },
        { label: "Gross Profit", q1: "43.5B", q2: "36.9B", q3: "40.0B", q4: "53.4B" },
        { label: "Operating Income", q1: "29.9B", q2: "24.1B", q3: "26.3B", q4: "35.2B" },
        { label: "Net Income", q1: "23.6B", q2: "19.8B", q3: "22.9B", q4: "33.9B" },
    ];

    const balanceSheet = [
        { label: "Total Assets", q1: "352.7B", q2: "337.4B", q3: "349.1B", q4: "381.1B" },
        { label: "Total Liabilities", q1: "290.4B", q2: "274.1B", q3: "281.3B", q4: "305.2B" },
        { label: "Total Equity", q1: "62.3B", q2: "63.3B", q3: "67.8B", q4: "75.9B" },
        { label: "Common Stock", q1: "73.1B", q2: "71.2B", q3: "69.1B", q4: "68.3B" },
    ];

    return (
        <div className="space-y-12 pb-24">
            <FinancialTable
                title="Income Statement"
                subtitle="All values in USD (Billions)"
                data={incomeStatement}
            />
            <FinancialTable
                title="Balance Sheet"
                subtitle="Quarterly Condensed View"
                data={balanceSheet}
            />
        </div>
    );
}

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
