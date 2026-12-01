
import { StockProfile } from "../lib/mockData";
import { cn } from "../lib/utils";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

interface StockHeaderProps {
    stock: StockProfile;
}

export function StockHeader({ stock }: StockHeaderProps) {
    const isPositive = stock.change >= 0;

    return (
        <div className="flex items-end justify-between gap-4 px-4 py-5 bg-white dark:bg-zinc-950 border-b border-zinc-100 dark:border-zinc-800 md:px-8 md:py-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                    {stock.symbol}
                </h1>
                <p className="text-zinc-500 font-medium">{stock.name}</p>
            </div>

            <div className="text-right">
                {stock.marketDataStatus === "pending" ? (
                    <div className="rounded bg-zinc-100 px-3 py-2 text-xs font-semibold text-zinc-500 dark:bg-zinc-900">
                        Market data pending
                    </div>
                ) : (
                    <>
                        <div className="flex items-center justify-end gap-2">
                            <span
                                className={cn(
                                    "rounded px-1.5 py-0.5 text-[10px] font-bold uppercase",
                                    stock.marketDataStatus === "live"
                                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                                        : "bg-zinc-100 text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400",
                                )}
                            >
                                Sample
                            </span>
                            <div className="text-xl font-bold text-zinc-900 dark:text-zinc-50 md:text-3xl">
                                ${stock.price.toFixed(2)}
                            </div>
                        </div>
                        <div
                            className={cn(
                                "flex items-center justify-end gap-1 text-xs font-medium md:text-base",
                                isPositive ? "text-green-600" : "text-red-600"
                            )}
                        >
                            {isPositive ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                            <span>
                                {isPositive ? "+" : ""}{stock.change} ({isPositive ? "+" : ""}{stock.changePercent}%)
                            </span>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
