"use client";

import { useAuth } from "../../lib/AuthContext";
import { useEffect } from "react";

// Since I can't easily "mv" files in a single tool call without risk, 
// I will rewrite the content into the new location.

import { useState } from "react";
import { Sidebar } from "../../components/Sidebar";
import { StockHeader } from "../../components/StockHeader";
import { Tabs, TabValue } from "../../components/Tabs";
import { Overview } from "../../components/views/Overview";
import { Financials } from "../../components/views/Financials";
import { AIBriefing } from "../../components/views/AIBriefing";
import { STOCKS } from "../../lib/mockData";
import { ThemeToggle } from "../../components/ThemeToggle";
import { AnimatePresence, motion } from "framer-motion";
import { ChatBot } from "../../components/ChatBot";
import { MarketTicker } from "../../components/MarketTicker";

export default function DashboardPage() {
    const { isLoggedIn } = useAuth();
    const [selectedSymbol, setSelectedSymbol] = useState<string>("AAPL");
    const [activeTab, setActiveTab] = useState<TabValue>("overview");

    const selectedStock = STOCKS.find((s) => s.symbol === selectedSymbol) || STOCKS[0];

    return (
        <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950 font-sans text-zinc-900 dark:text-zinc-50 transition-colors duration-300">
            <Sidebar
                stocks={STOCKS}
                selectedSymbol={selectedSymbol}
                onSelectStock={setSelectedSymbol}
            />

            <main className="flex-1 flex flex-col min-h-screen overflow-hidden relative">
                <MarketTicker />

                <div className="absolute top-14 right-8 z-50">
                    <ThemeToggle />
                </div>

                <StockHeader stock={selectedStock} />

                <Tabs activeTab={activeTab} onTabChange={setActiveTab} />

                <div className="flex-1 overflow-y-auto bg-zinc-50/50 dark:bg-zinc-900/10 p-8 scroll-smooth">
                    <div className="max-w-[1400px] mx-auto pb-12">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab + selectedSymbol}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                            >
                                {activeTab === "overview" && <Overview stock={selectedStock} />}
                                {activeTab === "analysis" && <AIBriefing stock={selectedStock} />}
                                {activeTab === "financials" && <Financials stock={selectedStock} />}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>

                <ChatBot />
            </main>
        </div>
    );
}
