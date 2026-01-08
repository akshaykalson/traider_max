
"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

interface TickerItem {
    symbol: string;
    price: string;
    change: string;
    isPositive: boolean;
}

const TICKER_DATA: TickerItem[] = [
    { symbol: "S&P 500", price: "5,088.80", change: "+1.03%", isPositive: true },
    { symbol: "NASDAQ", price: "15,996.82", change: "+1.14%", isPositive: true },
    { symbol: "DOW JONES", price: "39,131.53", change: "+0.16%", isPositive: true },
    { symbol: "BTC/USD", price: "64,300.20", change: "+2.55%", isPositive: true },
    { symbol: "GLD", price: "2,050.50", change: "-0.40%", isPositive: false },
    { symbol: "EUR/USD", price: "1.08", change: "+0.12%", isPositive: true },
    { symbol: "NVDA", price: "800.12", change: "+4.10%", isPositive: true },
];

// Duplicate list for seamless loop
const SCROLL_DATA = [...TICKER_DATA, ...TICKER_DATA, ...TICKER_DATA];

export function MarketTicker() {
    return (
        <div className="w-full bg-zinc-900 border-b border-zinc-800 text-white overflow-hidden py-2 whitespace-nowrap flex items-center h-10">
            <div className="bg-purple-600 px-3 py-2 text-xs font-bold mr-4 z-10 shrink-0">
                LIVE MARKETS
            </div>

            <motion.div
                className="flex items-center gap-12"
                animate={{ x: ["0%", "-50%"] }}
                transition={{
                    repeat: Infinity,
                    ease: "linear",
                    duration: 30
                }}
            >
                {SCROLL_DATA.map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs font-medium">
                        <span className="text-zinc-400">{item.symbol}</span>
                        <span>{item.price}</span>
                        <span className={`flex items-center ${item.isPositive ? "text-green-400" : "text-red-400"}`}>
                            {item.isPositive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                            {item.change}
                        </span>
                    </div>
                ))}
            </motion.div>
        </div>
    );
}
