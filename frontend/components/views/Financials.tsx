import {
    Activity,
    Database,
    ExternalLink,
    FileText,
    LoaderCircle,
    RefreshCw,
} from "lucide-react";
import { useState } from "react";

import {
    getApiAssetUrl,
    SecFinancials,
    SecQuarterlyStatementSeries,
    SecRatioGroup,
    SecStatementSeries,
} from "../../lib/api";

interface FinancialsProps {
    financials: SecFinancials | null;
    isLoading: boolean;
    error: string | null;
    onRetry: () => void;
}

export function Financials({ financials, isLoading, error, onRetry }: FinancialsProps) {
    const [periodMode, setPeriodMode] = useState<"annual" | "quarterly">("annual");
    if (isLoading && !financials) {
        return (
            <StatePanel
                icon={<LoaderCircle className="h-5 w-5 animate-spin" />}
                title="Loading SEC fundamentals"
                detail="Reading cached 10-K statements and recalculating annual ratios."
            />
        );
    }

    if (!financials) {
        return (
            <StatePanel
                icon={<Database className="h-5 w-5" />}
                title="SEC fundamentals unavailable"
                detail={error || "The filing ingestion job has not completed."}
                action={onRetry}
            />
        );
    }

    return (
        <div className="space-y-8 pb-24 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <section className="flex flex-col gap-4 rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 md:flex-row md:items-center md:justify-between">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase text-emerald-600">
                        <Database className="h-4 w-4" />
                        SEC EDGAR synchronized
                    </div>
                    <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Annual, quarterly and TTM fundamentals</h2>
                    <p className="mt-1 max-w-3xl text-sm text-zinc-500">
                        {financials.methodology} CIK {financials.cik}.
                    </p>
                </div>
                <div className="shrink-0 text-left md:text-right">
                    <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                        {financials.filing_count}
                    </p>
                    <p className="text-xs font-semibold uppercase text-zinc-400">cached financial reports</p>
                </div>
            </section>

            <div className="inline-flex w-fit rounded-md border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900">
                {(["annual", "quarterly"] as const).map((mode) => (
                    <button
                        key={mode}
                        type="button"
                        onClick={() => setPeriodMode(mode)}
                        className={`rounded px-4 py-2 text-xs font-bold capitalize ${periodMode === mode ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900" : "text-zinc-500"}`}
                    >
                        {mode}
                    </button>
                ))}
            </div>

            {financials.ttm_values.length > 0 && (
                <section>
                    <h3 className="mb-3 text-sm font-bold uppercase text-zinc-500">Trailing twelve months</h3>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                        {financials.ttm_values.filter((value) => ["revenue", "net_income", "diluted_eps", "free_cash_flow"].includes(value.code)).map((value) => (
                            <div key={value.code} className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
                                <p className="text-[10px] font-bold uppercase text-zinc-400">{value.label}</p>
                                <p className="mt-2 text-lg font-bold">{value.formatted_value}</p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <section>
                <div className="mb-4 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-purple-600" />
                    <h3 className="text-lg font-bold">Financial documents</h3>
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {financials.filings.map((filing) => (
                        <article
                            key={filing.accession_number}
                            className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-xs font-bold uppercase text-purple-600">
                                        {filing.form} · FY {filing.fiscal_year}
                                    </p>
                                    <p className="mt-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                        Period ended {formatDate(filing.period_end)}
                                    </p>
                                    <p className="mt-1 font-mono text-[11px] text-zinc-400">
                                        {filing.accession_number}
                                    </p>
                                </div>
                                <span className="rounded bg-zinc-100 px-2 py-1 text-[10px] font-bold text-zinc-500 dark:bg-zinc-800">
                                    {formatBytes(filing.content_bytes)}
                                </span>
                            </div>
                            <div className="mt-5 flex flex-wrap gap-2">
                                <DocumentLink href={filing.source_url} label="Open on SEC" />
                                {filing.cached_url && (
                                    <DocumentLink
                                        href={getApiAssetUrl(filing.cached_url)}
                                        label="Cached copy"
                                    />
                                )}
                            </div>
                            {filing.parse_coverage !== null && (
                                <p className="mt-3 text-[10px] text-zinc-400">
                                    {Math.round(filing.parse_coverage * 100)}% text coverage | {filing.parsed_sections || 0} sections
                                </p>
                            )}
                        </article>
                    ))}
                </div>
            </section>

            {periodMode === "annual" ? (
                <>
                    <FinancialTable title="Income Statement" subtitle="Annual values reported in each selected 10-K" periods={financials.periods} data={financials.statements.income || []} />
                    <FinancialTable title="Balance Sheet" subtitle="Fiscal year-end balances" periods={financials.periods} data={financials.statements.balance_sheet || []} />
                    <FinancialTable title="Cash Flow Statement" subtitle="Annual cash flows" periods={financials.periods} data={financials.statements.cash_flow || []} />
                </>
            ) : financials.quarterly_periods.length > 0 ? (
                <>
                    <QuarterlyFinancialTable title="Quarterly Income Statement" periods={financials.quarterly_periods} data={financials.quarterly_statements.income || []} />
                    <QuarterlyFinancialTable title="Quarterly Balance Sheet" periods={financials.quarterly_periods} data={financials.quarterly_statements.balance_sheet || []} />
                    <QuarterlyFinancialTable title="Quarterly Cash Flow" periods={financials.quarterly_periods} data={financials.quarterly_statements.cash_flow || []} />
                </>
            ) : (
                <StatePanel icon={<Database className="h-5 w-5" />} title="Quarterly statements pending" detail="The background worker has not imported 10-Q reports yet." />
            )}

            <section className="rounded-lg border border-zinc-800 bg-zinc-950 p-6 text-white md:p-8">
                <div className="mb-6 flex items-center gap-3">
                    <Activity className="h-5 w-5 text-purple-400" />
                    <div>
                        <h3 className="text-lg font-bold">SEC-derived ratios</h3>
                        <p className="text-xs text-zinc-400">
                            Threshold scores are deterministic version-one heuristics, not investment advice.
                        </p>
                    </div>
                </div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
                    {Object.entries(financials.ratio_groups).map(([key, group]) => (
                        <RatioList key={key} group={group} />
                    ))}
                </div>
            </section>
        </div>
    );
}

function QuarterlyFinancialTable({
    title,
    periods,
    data,
}: {
    title: string;
    periods: SecFinancials["quarterly_periods"];
    data: SecQuarterlyStatementSeries[];
}) {
    return (
        <section className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="border-b border-zinc-200 p-5 dark:border-zinc-800">
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-1 text-xs text-zinc-500">Discrete quarters; Q4 is annual 10-K less Q1-Q3.</p>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left">
                    <thead>
                        <tr className="bg-zinc-50 dark:bg-zinc-800/50">
                            <th className="p-4 text-xs font-bold uppercase text-zinc-400">Metric</th>
                            {periods.map((period) => (
                                <th key={period.key} className="p-4 text-right text-xs font-bold uppercase text-zinc-400">{period.label}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                        {data.map((row) => (
                            <tr key={row.code}>
                                <td className="p-4 text-sm font-semibold">{row.label}</td>
                                {periods.map((period) => {
                                    const value = row.values.find((item) => item.period_key === period.key);
                                    return (
                                        <td key={period.key} className="p-4 text-right font-mono text-sm text-zinc-600 dark:text-zinc-300">
                                            {value?.formatted_value || "N/A"}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

function FinancialTable({
    title,
    subtitle,
    periods,
    data,
}: {
    title: string;
    subtitle: string;
    periods: SecFinancials["periods"];
    data: SecStatementSeries[];
}) {
    return (
        <section className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="border-b border-zinc-200 p-5 dark:border-zinc-800">
                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{title}</h3>
                <p className="mt-1 text-xs text-zinc-500">{subtitle}</p>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left">
                    <thead>
                        <tr className="bg-zinc-50 dark:bg-zinc-800/50">
                            <th className="p-4 text-xs font-bold uppercase text-zinc-400">Metric</th>
                            {periods.map((period) => (
                                <th key={period.fiscal_year} className="p-4 text-right text-xs font-bold uppercase text-zinc-400">
                                    <span className="block">{period.label}</span>
                                    <span className="mt-1 block text-[9px] font-medium normal-case text-zinc-400">
                                        {formatDate(period.period_end)}
                                    </span>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                        {data.map((row) => (
                            <tr key={row.code} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30">
                                <td className="p-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                    {row.label}
                                </td>
                                {periods.map((period) => {
                                    const value = row.values.find((item) => item.fiscal_year === period.fiscal_year);
                                    return (
                                        <td key={period.fiscal_year} className="p-4 text-right font-mono text-sm text-zinc-600 dark:text-zinc-300">
                                            {value?.formatted_value || "N/A"}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

function RatioList({ group }: { group: SecRatioGroup }) {
    return (
        <div>
            <div className="mb-4 flex items-baseline justify-between gap-3 border-b border-zinc-800 pb-3">
                <h4 className="text-xs font-bold uppercase text-zinc-400">{group.title}</h4>
                <span className="text-sm font-bold text-zinc-200">
                    {group.score > 0 ? `${group.score}/10` : "Pending"}
                </span>
            </div>
            <div className="space-y-3">
                {group.ratios.map((ratio) => (
                    <div key={ratio.code} title={`Formula: ${ratio.formula}`}>
                        <div className="flex items-start justify-between gap-4">
                            <span className="text-xs text-zinc-400">{ratio.label}</span>
                            <span className={ratioColor(ratio.status)}>{ratio.formatted_value}</span>
                        </div>
                        <p className="mt-1 truncate font-mono text-[9px] text-zinc-600">{ratio.formula}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

function DocumentLink({ href, label }: { href: string; label: string }) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-700 hover:border-purple-400 hover:text-purple-600 dark:border-zinc-700 dark:text-zinc-300"
        >
            {label}
            <ExternalLink className="h-3 w-3" />
        </a>
    );
}

function StatePanel({
    icon,
    title,
    detail,
    action,
}: {
    icon: React.ReactNode;
    title: string;
    detail: string;
    action?: () => void;
}) {
    return (
        <div className="flex min-h-72 items-center justify-center rounded-lg border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="max-w-lg text-center">
                <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-purple-50 text-purple-600 dark:bg-purple-950/40">
                    {icon}
                </div>
                <h3 className="font-bold">{title}</h3>
                <p className="mt-2 text-sm text-zinc-500">{detail}</p>
                {action && (
                    <button
                        type="button"
                        onClick={action}
                        className="mt-5 inline-flex items-center gap-2 rounded bg-zinc-900 px-4 py-2 text-xs font-bold text-white dark:bg-white dark:text-zinc-900"
                    >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Retry
                    </button>
                )}
            </div>
        </div>
    );
}

function ratioColor(status: string): string {
    if (status === "good") return "text-sm font-bold text-emerald-400";
    if (status === "bad") return "text-sm font-bold text-red-400";
    return "text-sm font-bold text-zinc-100";
}

function formatDate(value: string): string {
    return new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
    }).format(new Date(`${value}T00:00:00Z`));
}

function formatBytes(value: number | null): string {
    if (!value) return "N/A";
    return `${(value / 1024 / 1024).toFixed(1)} MB`;
}
