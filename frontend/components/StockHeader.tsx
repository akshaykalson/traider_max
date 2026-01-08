
import { StockProfile } from "../lib/mockData";
import { cn } from "../lib/utils";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

interface StockHeaderProps {
    stock: StockProfile;
}

export function StockHeader({ stock }: StockHeaderProps) {
    const isPositive = stock.change >= 0;

    return (
        <div className="flex items-end justify-between px-8 py-6 bg-white dark:bg-zinc-950 border-b border-zinc-100 dark:border-zinc-800">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                    {stock.symbol}
                </h1>
                <p className="text-zinc-500 font-medium">{stock.name}</p>
            </div>

            <div className="text-right">
                <div className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
                    ${stock.price.toFixed(2)}
                </div>
                <div
                    className={cn(
                        "flex items-center justify-end gap-1 font-medium",
                        isPositive ? "text-green-600" : "text-red-600"
                    )}
                >
                    {isPositive ? (
                        <ArrowUpRight className="h-4 w-4" />
                    ) : (
                        <ArrowDownRight className="h-4 w-4" />
                    )}
                    <span>
                        {isPositive ? "+" : ""}{stock.change} ({isPositive ? "+" : ""}{stock.changePercent}%)
                    </span>
                </div>
            </div>
        </div>
    );
}
