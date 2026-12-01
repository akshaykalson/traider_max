import { AnimatePresence, motion } from "framer-motion";
import {
    ChevronLeft,
    ChevronRight,
    LayoutDashboard,
    LoaderCircle,
    Plus,
    Trash2,
} from "lucide-react";
import { useState } from "react";

import { StockProfile } from "../lib/mockData";
import { cn } from "../lib/utils";
import { WatchlistSearch } from "./WatchlistSearch";

interface SidebarProps {
    stocks: StockProfile[];
    selectedSymbol: string | null;
    onSelectStock: (symbol: string) => void;
    onAddStock: (symbol: string) => Promise<void>;
    onRemoveStock: (symbol: string) => Promise<void>;
}

export function Sidebar({
    stocks,
    selectedSymbol,
    onSelectStock,
    onAddStock,
    onRemoveStock,
}: SidebarProps) {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [removingSymbol, setRemovingSymbol] = useState<string | null>(null);
    const [removeError, setRemoveError] = useState<string | null>(null);

    const removeStock = async (symbol: string) => {
        setRemovingSymbol(symbol);
        setRemoveError(null);
        try {
            await onRemoveStock(symbol);
        } catch (error) {
            setRemoveError(error instanceof Error ? error.message : `Could not remove ${symbol} from watch list.`);
        } finally {
            setRemovingSymbol(null);
        }
    };

    return (
        <motion.aside
            animate={{ width: isCollapsed ? 80 : 256 }}
            className="sticky top-0 z-40 flex h-screen flex-col border-r border-zinc-200 bg-white/80 backdrop-blur-md transition-all duration-300 ease-in-out dark:border-zinc-800 dark:bg-zinc-950/80 max-md:!w-20"
        >
            <button
                type="button"
                aria-label={isCollapsed ? "Expand watch list" : "Collapse watch list"}
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="absolute -right-3 top-9 z-50 hidden rounded-full border border-zinc-200 bg-white p-1 text-zinc-500 shadow-sm hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 md:block"
            >
                {isCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
            </button>

            <div className="flex h-[88px] items-center justify-center overflow-hidden border-b border-zinc-100 p-6 dark:border-zinc-800">
                <AnimatePresence mode="wait">
                    {!isCollapsed ? (
                        <motion.div key="full-logo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                            <div className="select-none text-lg md:text-2xl font-black italic tracking-tighter text-zinc-900 dark:text-white">
                                trAIder
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div key="mini-logo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="rounded-lg bg-purple-600 p-2">
                            <LayoutDashboard className="h-6 w-6 text-white" />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="flex-1 overflow-y-auto py-5 scrollbar-hide">
                <div className={cn("mb-3 flex items-center px-3", isCollapsed ? "justify-center" : "justify-between md:px-5")}>
                    {!isCollapsed && (
                        <h2 className="hidden text-xs font-bold uppercase tracking-wider text-zinc-400 md:block">
                            Watch List
                        </h2>
                    )}
                    <button
                        type="button"
                        onClick={() => setIsSearchOpen(true)}
                        aria-label="Search and add stock"
                        title="Search and add stock"
                        className="rounded-md border border-zinc-200 p-1.5 text-zinc-500 hover:border-purple-300 hover:text-purple-600 dark:border-zinc-700"
                    >
                        <Plus className="h-4 w-4" />
                    </button>
                </div>

                {removeError && !isCollapsed && (
                    <p className="mx-3 mb-3 rounded-md border border-red-100 bg-red-50 px-2 py-1.5 text-xs text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300 md:mx-5">
                        {removeError}
                    </p>
                )}

                <div className="space-y-1 px-3">
                    {stocks.map((stock) => {
                        const isSelected = selectedSymbol === stock.symbol;
                        const isRemoving = removingSymbol === stock.symbol;
                        return (
                            <div
                                key={stock.symbol}
                                className={cn(
                                    "group relative flex items-center overflow-hidden rounded-xl text-sm transition-colors",
                                    isSelected
                                        ? "bg-purple-50 font-semibold text-purple-700 dark:bg-purple-900/30 dark:text-purple-300"
                                        : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900",
                                )}
                            >
                                <button
                                    type="button"
                                    aria-label={`Select ${stock.symbol} ${stock.name}`}
                                    onClick={() => onSelectStock(stock.symbol)}
                                    className={cn("flex min-w-0 flex-1 items-center px-3 py-3 text-left", isCollapsed ? "justify-center" : "gap-3")}
                                >
                                    <span className="relative z-10 font-mono font-bold">{stock.symbol.substring(0, 1)}</span>
                                    {!isCollapsed && (
                                        <span className="relative z-10 hidden min-w-0 flex-1 items-center justify-between gap-2 md:flex">
                                            <span className="truncate">{stock.name}</span>
                                            <StockBadge stock={stock} />
                                        </span>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    disabled={isRemoving}
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        void removeStock(stock.symbol);
                                    }}
                                    aria-label={`Remove ${stock.symbol} from watch list`}
                                    title={`Remove ${stock.symbol}`}
                                    className={cn(
                                        "shrink-0 rounded p-1.5 text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600 focus:bg-red-50 focus:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-red-950/30 dark:hover:text-red-300",
                                        isCollapsed ? "mr-1" : "mr-2",
                                    )}
                                >
                                    {isRemoving ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                                </button>
                            </div>
                        );
                    })}
                    {stocks.length === 0 && !isCollapsed && (
                        <p className="hidden px-2 py-6 text-center text-xs text-zinc-400 md:block">
                            Your watch list is empty.
                        </p>
                    )}
                </div>
            </div>

            <div className="hidden border-t border-zinc-100 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50 md:block">
                <div className={cn("flex items-center gap-3 rounded-lg p-2", isCollapsed ? "justify-center" : "")}>
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-600 text-white">
                        <span className="text-xs font-bold">G</span>
                    </div>
                    {!isCollapsed && (
                        <div className="truncate text-sm">
                            <p className="font-semibold text-zinc-900 dark:text-zinc-100">Guest</p>
                            <p className="text-xs text-zinc-500">Temporary workspace</p>
                        </div>
                    )}
                </div>
            </div>

            <WatchlistSearch
                isOpen={isSearchOpen}
                onClose={() => setIsSearchOpen(false)}
                onAddStock={onAddStock}
            />
        </motion.aside>
    );
}

function StockBadge({ stock }: { stock: StockProfile }) {
    if (stock.filingStatus === "pending" || stock.filingStatus === "importing") {
        return (
            <span title={stock.ingestionStage} className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] uppercase text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                {stock.ingestionStage?.replaceAll("_", " ") || "Importing"}
            </span>
        );
    }
    if (stock.marketDataStatus === "pending") {
        const text = stock.filingStatus === "ready" ? "SEC" : stock.filingStatus || "Pending";
        return (
            <span className="shrink-0 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] uppercase text-zinc-500 dark:bg-zinc-800">
                {text}
            </span>
        );
    }
    return (
        <span className={cn(
            "shrink-0 rounded px-1.5 py-0.5 text-xs",
            stock.change >= 0
                ? "bg-green-100 text-green-600 dark:bg-green-900/30"
                : "bg-red-100 text-red-600 dark:bg-red-900/30",
        )}>
            {stock.changePercent}%
        </span>
    );
}
