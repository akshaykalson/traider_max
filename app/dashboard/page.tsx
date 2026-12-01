"use client";

import { useState } from "react";
import { RefreshCw, ListPlus } from "lucide-react";
import { Sidebar } from "../../components/Sidebar";
import { StockHeader } from "../../components/StockHeader";
import { Tabs, TabValue } from "../../components/Tabs";
import { Overview } from "../../components/views/Overview";
import { Financials } from "../../components/views/Financials";
import { AIBriefing } from "../../components/views/AIBriefing";
import { ThemeToggle } from "../../components/ThemeToggle";
import { ChatBot } from "../../components/ChatBot";
import { MarketTicker } from "../../components/MarketTicker";
import { demoWorkspace, getDemoAnalysis } from "../../lib/api";

export default function DashboardPage() {
    const [stocks, setStocks] = useState(() => demoWorkspace.list());
    const [selectedSymbol, setSelectedSymbol] = useState<string | null>("AAPL");
    const [activeTab, setActiveTab] = useState<TabValue>("overview");
    const [resetCount, setResetCount] = useState(0);
    const selectedStock = stocks.find((stock) => stock.symbol === selectedSymbol);

    function resetDemo() {
        demoWorkspace.reset();
        setStocks(demoWorkspace.list());
        setSelectedSymbol("AAPL");
        setActiveTab("overview");
        setResetCount((count) => count + 1);
    }

    return (
        <div className="flex min-h-screen bg-zinc-50 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
            <Sidebar
                key={resetCount}
                stocks={stocks}
                selectedSymbol={selectedSymbol}
                onSelectStock={setSelectedSymbol}
                onAddStock={async (symbol) => {
                    const stock = demoWorkspace.add(symbol);
                    setStocks(demoWorkspace.list());
                    setSelectedSymbol(stock.symbol);
                }}
                onRemoveStock={async (symbol) => {
                    demoWorkspace.remove(symbol);
                    const remaining = demoWorkspace.list();
                    setStocks(remaining);
                    if (symbol === selectedSymbol) setSelectedSymbol(remaining[0]?.symbol ?? null);
                }}
            />
            <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
                <MarketTicker stocks={stocks} isLoading={false} />
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-200 bg-purple-50 px-4 py-3 dark:border-purple-900 dark:bg-purple-950/30 md:px-8">
                    <div className="text-sm">
                        <p className="font-semibold text-purple-800 dark:text-purple-200">Interactive demo · No account needed</p>
                        <p className="mt-1 text-zinc-600 dark:text-zinc-400">Sample data and preset answers. Your watchlist and chat reset on reload.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button type="button" onClick={resetDemo} className="flex items-center gap-2 rounded-lg border border-purple-200 bg-white px-3 py-2 text-sm font-semibold text-purple-700 hover:bg-purple-100 dark:border-purple-800 dark:bg-zinc-900 dark:text-purple-300">
                            <RefreshCw className="h-4 w-4" /> Reset demo
                        </button>
                        <ThemeToggle />
                    </div>
                </div>
                {selectedStock ? (
                    <>
                        <StockHeader stock={selectedStock} />
                        <Tabs activeTab={activeTab} onTabChange={setActiveTab} />
                        <div className="flex-1 p-4 md:p-8">
                            <div key={`${selectedSymbol}-${resetCount}`} className="mx-auto max-w-[1400px] pb-16">
                                {activeTab === "overview" && <Overview stock={selectedStock} analysis={getDemoAnalysis(selectedStock)} />}
                                {activeTab === "analysis" && <AIBriefing stock={selectedStock} />}
                                {activeTab === "financials" && <Financials stock={selectedStock} />}
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex flex-1 items-center justify-center p-8 text-center">
                        <div>
                            <ListPlus className="mx-auto mb-4 h-8 w-8 text-purple-500" />
                            <h1 className="text-xl font-bold">Your Watch List is empty</h1>
                            <p className="mt-2 text-sm text-zinc-500">Use the plus button to add a sample company, or reset the demo.</p>
                        </div>
                    </div>
                )}
                <ChatBot key={`${selectedSymbol}-${resetCount}`} symbol={selectedSymbol} />
            </main>
        </div>
    );
}
