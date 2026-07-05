
"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { StockProfile } from "../lib/mockData";

interface MarketTickerProps {
    stocks: StockProfile[];
    isLoading: boolean;
}

export function MarketTicker({ stocks, isLoading }: MarketTickerProps) {
    const scrollData = [...stocks, ...stocks, ...stocks];

    return (
        <div className="w-full bg-zinc-900 border-b border-zinc-800 text-white overflow-hidden py-2 whitespace-nowrap flex items-center h-10">
            <div className="bg-purple-600 px-3 py-2 text-xs font-bold mr-4 z-10 shrink-0">
                {isLoading ? "CONNECTING" : "BACKEND SNAPSHOT"}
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
                {scrollData.map((stock, i) => (
                    <div key={`${stock.symbol}-${i}`} className="flex items-center gap-2 text-xs font-medium">
                        <span className="text-zinc-400">{stock.symbol}</span>
                        {stock.marketDataStatus === "pending" ? (
                            <span className="text-zinc-500">price pending</span>
                        ) : (
                            <>
                                <span>${stock.price.toFixed(2)}</span>
                                <span className={`flex items-center ${stock.change >= 0 ? "text-green-400" : "text-red-400"}`}>
                                    {stock.change >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                                    {stock.change >= 0 ? "+" : ""}{stock.changePercent.toFixed(2)}%
                                </span>
                            </>
                        )}
                    </div>
                ))}
            </motion.div>
        </div>
    );
}
