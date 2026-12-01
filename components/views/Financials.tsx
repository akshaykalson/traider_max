import type { FinancialEntry, StockProfile } from "../../lib/mockData";

export function Financials({ stock }: { stock: StockProfile }) {
    const tables: { title: string; rows: FinancialEntry[] }[] = [
        { title: "Income Statement", rows: stock.incomeStatement },
        { title: "Balance Sheet", rows: stock.balanceSheet },
        { title: "Cash Flow Statement", rows: stock.cashFlowStatement },
    ];
    return (
        <div className="space-y-6">
            <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="text-xl font-bold">{stock.name} · Sample financials</h2>
                <p className="mt-2 text-sm text-zinc-500">Illustrative quarterly figures from the original demo dataset. These are not current SEC filings. B = billions of USD; M = millions of USD.</p>
            </section>
            {tables.map(({ title, rows }) => (
                <section key={title} className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                    <h3 className="border-b border-zinc-200 p-5 text-lg font-bold dark:border-zinc-800">{title}</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[580px] text-left text-sm">
                            <thead className="bg-zinc-50 text-zinc-500 dark:bg-zinc-800/50">
                                <tr><th scope="col" className="p-4">Metric</th>{[1, 2, 3, 4].map((q) => <th scope="col" key={q} className="p-4 text-right">Sample Q{q}</th>)}</tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                                {rows.map((row) => <tr key={row.label}>
                                    <th scope="row" className="p-4 font-medium">{row.label}</th>
                                    {(["q1", "q2", "q3", "q4"] as const).map((q) => <td key={q} className="p-4 text-right font-mono">{row[q]}</td>)}
                                </tr>)}
                            </tbody>
                        </table>
                    </div>
                </section>
            ))}
        </div>
    );
}
