import { StockProfile } from "../lib/mockData";
import { cn } from "../lib/utils";
import { LayoutDashboard, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import Image from "next/image";

interface SidebarProps {
    stocks: StockProfile[];
    selectedSymbol: string;
    onSelectStock: (symbol: string) => void;
}

export function Sidebar({ stocks, selectedSymbol, onSelectStock }: SidebarProps) {
    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
        <motion.div
            animate={{ width: isCollapsed ? 80 : 256 }}
            className="border-r border-zinc-200 dark:border-zinc-800 h-screen flex flex-col bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md sticky top-0 relative z-40 transition-all duration-300 ease-in-out"
        >
            {/* Toggle Button */}
            <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="absolute -right-3 top-9 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-full p-1 shadow-sm hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors z-50 text-zinc-500"
            >
                {isCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
            </button>

            <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex flex-col items-center justify-center overflow-hidden h-[88px]">
                <AnimatePresence mode="wait">
                    {!isCollapsed ? (
                        <motion.div
                            key="full-logo"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center"
                        >
                            <div className="text-2xl font-black tracking-tighter italic select-none text-zinc-900 dark:text-white">
                                trAIder
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="mini-logo"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="bg-purple-600 p-2 rounded-lg"
                        >
                            <LayoutDashboard className="h-6 w-6 text-white" />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="flex-1 overflow-y-auto py-6 scrollbar-hide">
                {!isCollapsed && (
                    <div className="px-6 mb-3 text-xs font-bold text-zinc-400 uppercase tracking-wider animate-in fade-in">
                        Watchlist
                    </div>
                )}
                <div className="space-y-1 px-3">
                    {stocks.map((stock) => (
                        <button
                            key={stock.symbol}
                            onClick={() => onSelectStock(stock.symbol)}
                            className={cn(
                                "relative text-left px-3 py-3 rounded-xl text-sm transition-all duration-200 group overflow-hidden flex items-center",
                                isCollapsed ? "justify-center w-full" : "w-full space-x-3",
                                selectedSymbol === stock.symbol
                                    ? "text-purple-700 dark:text-purple-300 font-semibold shadow-sm"
                                    : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                            )}
                        >
                            {selectedSymbol === stock.symbol && (
                                <motion.div
                                    layoutId="activeStock"
                                    className="absolute inset-0 bg-purple-50 dark:bg-purple-900/30"
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                />
                            )}

                            <span className="relative z-10 font-bold font-mono">{stock.symbol.substring(0, 1)}</span>

                            {!isCollapsed && (
                                <motion.div
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="flex-1 flex justify-between items-center relative z-10"
                                >
                                    <span className="truncate max-w-[100px]">{stock.name}</span>
                                    <span className={cn(
                                        "text-xs px-1.5 py-0.5 rounded ml-2",
                                        stock.change >= 0 ? "text-green-600 bg-green-100 dark:bg-green-900/30" : "text-red-600 bg-red-100 dark:bg-red-900/30"
                                    )}>
                                        {stock.changePercent}%
                                    </span>
                                </motion.div>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 overflow-hidden">
                <div className={cn("flex items-center gap-3 p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer", isCollapsed ? "justify-center" : "")}>
                    <div className="h-9 w-9 shrink-0 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-white shadow-md">
                        <span className="text-xs font-bold">JD</span>
                    </div>
                    {!isCollapsed && (
                        <div className="text-sm truncate">
                            <p className="font-semibold text-zinc-900 dark:text-zinc-100">John Doe</p>
                            <p className="text-xs text-zinc-500">Pro Plan</p>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
