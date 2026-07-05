"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Sidebar } from "../../components/Sidebar";
import { StockHeader } from "../../components/StockHeader";
import { Tabs, TabValue } from "../../components/Tabs";
import { Overview } from "../../components/views/Overview";
import { Financials } from "../../components/views/Financials";
import { AIBriefing } from "../../components/views/AIBriefing";
import { BackendBriefing } from "../../components/views/BackendBriefing";
import { STOCKS } from "../../lib/mockData";
import {
    getApiErrorMessage,
    addWatchlistStock,
    getStockBriefing,
    getStockAnalysis,
    getStockFinancials,
    getStockNews,
    getStocks,
    removeWatchlistStock,
    SecFinancials,
    StockAnalysis,
    CompanyNewsResponse,
} from "../../lib/api";
import { mergeApiStocks, mergeSecFinancials, mergeStockAnalysis, withoutSavedFundamentals } from "../../lib/stockData";
import { ThemeToggle } from "../../components/ThemeToggle";
import { AnimatePresence, motion } from "framer-motion";
import { ChatBot } from "../../components/ChatBot";
import { MarketTicker } from "../../components/MarketTicker";
import { AlertCircle, CheckCircle2, ListPlus, LoaderCircle, RefreshCw } from "lucide-react";

type BackendStatus = "loading" | "connected" | "fallback";

export default function DashboardPage() {
    const [stocks, setStocks] = useState(STOCKS);
    const [selectedSymbol, setSelectedSymbol] = useState<string | null>("AAPL");
    const [activeTab, setActiveTab] = useState<TabValue>("overview");
    const [backendStatus, setBackendStatus] = useState<BackendStatus>("loading");
    const [backendError, setBackendError] = useState<string | null>(null);
    const [briefing, setBriefing] = useState<string | null>(null);
    const [briefingError, setBriefingError] = useState<string | null>(null);
    const [isBriefingLoading, setIsBriefingLoading] = useState(false);
    const [financials, setFinancials] = useState<SecFinancials | null>(null);
    const [financialsError, setFinancialsError] = useState<string | null>(null);
    const [isFinancialsLoading, setIsFinancialsLoading] = useState(true);
    const [analysis, setAnalysis] = useState<StockAnalysis | null>(null);
    const [analysisError, setAnalysisError] = useState<string | null>(null);
    const [isAnalysisLoading, setIsAnalysisLoading] = useState(false);
    const [news, setNews] = useState<CompanyNewsResponse | null>(null);

    const savedSelectedStock = useMemo(
        () => stocks.find((stock) => stock.symbol === selectedSymbol) || null,
        [selectedSymbol, stocks],
    );
    const selectedStock = useMemo(() => {
        if (!savedSelectedStock) return null;
        const withFinancials = financials?.symbol === savedSelectedStock.symbol
            ? mergeSecFinancials(savedSelectedStock, financials)
            : withoutSavedFundamentals(savedSelectedStock);
        return analysis?.symbol === savedSelectedStock.symbol
            ? mergeStockAnalysis(withFinancials, analysis)
            : withFinancials;
    }, [analysis, financials, savedSelectedStock]);

    const loadStocks = useCallback(async (signal?: AbortSignal, quiet = false) => {
        if (!quiet) {
            setBackendStatus("loading");
            setBackendError(null);
        }

        try {
            const apiStocks = await getStocks(signal);
            const mergedStocks = mergeApiStocks(apiStocks);

            setStocks(mergedStocks);
            setBackendStatus("connected");
        } catch (error) {
            if (signal?.aborted) return;
            setStocks(STOCKS);
            setBackendError(getApiErrorMessage(error));
            setBackendStatus("fallback");
        }
    }, []);

    const loadBriefing = useCallback(async (signal?: AbortSignal) => {
        if (!selectedSymbol) return;
        setBriefing(null);
        setBriefingError(null);
        setIsBriefingLoading(true);

        try {
            setBriefing(await getStockBriefing(selectedSymbol, signal));
        } catch (error) {
            if (signal?.aborted) return;
            setBriefingError(getApiErrorMessage(error));
        } finally {
            if (!signal?.aborted) setIsBriefingLoading(false);
        }
    }, [selectedSymbol]);

    const loadFinancials = useCallback(async (symbol: string, signal?: AbortSignal) => {
        setFinancials(null);
        setFinancialsError(null);
        setIsFinancialsLoading(true);

        try {
            setFinancials(await getStockFinancials(symbol, signal));
        } catch (error) {
            if (signal?.aborted) return;
            setFinancialsError(getApiErrorMessage(error));
        } finally {
            if (!signal?.aborted) setIsFinancialsLoading(false);
        }
    }, []);

    const loadAnalysis = useCallback(async (symbol: string, signal?: AbortSignal) => {
        setAnalysis(null);
        setAnalysisError(null);
        setIsAnalysisLoading(true);
        try {
            setAnalysis(await getStockAnalysis(symbol, signal));
        } catch (error) {
            if (signal?.aborted) return;
            setAnalysisError(getApiErrorMessage(error));
        } finally {
            if (!signal?.aborted) setIsAnalysisLoading(false);
        }
    }, []);

    const loadNews = useCallback(async (symbol: string, signal?: AbortSignal) => {
        try {
            setNews(await getStockNews(symbol, signal));
        } catch {
            if (!signal?.aborted) setNews(null);
        }
    }, []);

    const handleAddStock = useCallback(async (symbol: string) => {
        const apiStock = await addWatchlistStock(symbol);
        const addedStock = mergeApiStocks([apiStock])[0];
        setStocks((current) => [
            ...current.filter((stock) => stock.symbol !== addedStock.symbol),
            addedStock,
        ]);
        setSelectedSymbol(addedStock.symbol);
        setBackendStatus("connected");
        setBackendError(null);
    }, []);

    const handleRemoveStock = useCallback(async (symbol: string) => {
        await removeWatchlistStock(symbol);
        const remaining = stocks.filter((stock) => stock.symbol !== symbol);
        setStocks(remaining);
        if (selectedSymbol === symbol) {
            setSelectedSymbol(remaining[0]?.symbol || null);
        }
    }, [selectedSymbol, stocks]);

    useEffect(() => {
        const controller = new AbortController();
        void loadStocks(controller.signal);
        return () => controller.abort();
    }, [loadStocks]);

    useEffect(() => {
        if (stocks.length === 0) {
            setSelectedSymbol(null);
        } else if (!selectedSymbol || !stocks.some((stock) => stock.symbol === selectedSymbol)) {
            setSelectedSymbol(stocks[0].symbol);
        }
    }, [selectedSymbol, stocks]);

    useEffect(() => {
        if (!stocks.some((stock) => stock.filingStatus === "pending" || stock.filingStatus === "importing")) return;
        const timer = window.setInterval(() => void loadStocks(undefined, true), 3000);
        return () => window.clearInterval(timer);
    }, [loadStocks, stocks]);

    useEffect(() => {
        if (!selectedSymbol || savedSelectedStock?.filingStatus === "pending" || savedSelectedStock?.filingStatus === "importing") {
            setFinancials(null);
            setFinancialsError(null);
            setIsFinancialsLoading(false);
            return;
        }
        const controller = new AbortController();
        void loadFinancials(selectedSymbol, controller.signal);
        return () => controller.abort();
    }, [loadFinancials, savedSelectedStock?.filingStatus, selectedSymbol]);

    useEffect(() => {
        if (!selectedSymbol || savedSelectedStock?.filingStatus === "pending" || savedSelectedStock?.filingStatus === "importing") {
            setAnalysis(null);
            setAnalysisError(null);
            setIsAnalysisLoading(false);
            return;
        }
        const controller = new AbortController();
        void loadAnalysis(selectedSymbol, controller.signal);
        return () => controller.abort();
    }, [loadAnalysis, savedSelectedStock?.filingStatus, selectedSymbol]);

    useEffect(() => {
        if (!selectedSymbol) {
            setNews(null);
            return;
        }
        const controller = new AbortController();
        void loadNews(selectedSymbol, controller.signal);
        return () => controller.abort();
    }, [loadNews, savedSelectedStock?.filingStatus, selectedSymbol]);

    useEffect(() => {
        if (activeTab !== "analysis") return;

        const controller = new AbortController();
        void loadBriefing(controller.signal);
        return () => controller.abort();
    }, [activeTab, loadBriefing]);

    return (
        <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950 font-sans text-zinc-900 dark:text-zinc-50 transition-colors duration-300">
            <Sidebar
                stocks={stocks}
                selectedSymbol={selectedSymbol}
                onSelectStock={setSelectedSymbol}
                onAddStock={handleAddStock}
                onRemoveStock={handleRemoveStock}
            />

            <main className="flex-1 flex flex-col min-h-screen overflow-hidden relative">
                <MarketTicker stocks={stocks} isLoading={backendStatus === "loading"} />

                <BackendConnectionBanner
                    status={backendStatus}
                    error={backendError}
                    onRetry={() => void loadStocks()}
                />

                <div className="absolute top-14 right-3 z-50 md:right-8">
                    <ThemeToggle />
                </div>

                {selectedStock && selectedSymbol ? (
                    <>
                        <StockHeader stock={selectedStock} />
                        <Tabs activeTab={activeTab} onTabChange={setActiveTab} />

                        <div className="flex-1 overflow-y-auto bg-zinc-50/50 p-4 scroll-smooth dark:bg-zinc-900/10 md:p-8">
                            <div className="max-w-[1400px] mx-auto pb-12">
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={activeTab + selectedSymbol}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        {activeTab === "overview" && (
                                            <Overview
                                                stock={selectedStock}
                                                analysis={analysis?.symbol === selectedSymbol ? analysis : null}
                                                isAnalysisLoading={isAnalysisLoading}
                                                analysisError={analysisError}
                                                news={news?.symbol === selectedSymbol ? news : null}
                                            />
                                        )}
                                        {activeTab === "analysis" && (
                                            <>
                                                <BackendBriefing
                                                    symbol={selectedSymbol}
                                                    briefing={briefing}
                                                    isLoading={isBriefingLoading}
                                                    error={briefingError}
                                                    onRetry={() => void loadBriefing()}
                                                />
                                                <AIBriefing stock={selectedStock} />
                                            </>
                                        )}
                                        {activeTab === "financials" && (
                                            <Financials
                                                financials={financials?.symbol === selectedSymbol ? financials : null}
                                                isLoading={isFinancialsLoading}
                                                error={financialsError}
                                                onRetry={() => void loadFinancials(selectedSymbol)}
                                            />
                                        )}
                                    </motion.div>
                                </AnimatePresence>
                            </div>
                        </div>
                    </>
                ) : (
                    <EmptyWatchList />
                )}

                <ChatBot symbol={selectedSymbol} />
            </main>
        </div>
    );
}

function EmptyWatchList() {
    return (
        <div className="flex flex-1 items-center justify-center bg-zinc-50 p-8 dark:bg-zinc-950">
            <div className="max-w-md text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-purple-600 dark:bg-purple-950/40">
                    <ListPlus className="h-5 w-5" />
                </div>
                <h1 className="text-xl font-bold">Your Watch List is empty</h1>
                <p className="mt-2 text-sm text-zinc-500">
                    Use the plus button in the left panel to search the SEC ticker catalogue and add a company.
                </p>
            </div>
        </div>
    );
}

function BackendConnectionBanner({
    status,
    error,
    onRetry,
}: {
    status: BackendStatus;
    error: string | null;
    onRetry: () => void;
}) {
    const isLoading = status === "loading";
    const isConnected = status === "connected";

    return (
        <div
            className="flex min-h-9 items-center justify-between border-b border-zinc-100 bg-white px-4 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950 md:px-8"
            aria-live="polite"
        >
            <div className="flex items-center gap-2">
                {isLoading && <LoaderCircle className="h-3.5 w-3.5 animate-spin text-zinc-400" />}
                {isConnected && <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />}
                {status === "fallback" && <AlertCircle className="h-3.5 w-3.5 text-amber-600" />}
                <span className="font-medium text-zinc-600 dark:text-zinc-300">
                    {isLoading && "Connecting to FastAPI..."}
                    {isConnected && "FastAPI connected | Saved backend dataset"}
                    {status === "fallback" && "FastAPI unavailable | Showing saved frontend data"}
                </span>
                {status === "fallback" && error && (
                    <span className="hidden text-zinc-400 lg:inline">({error})</span>
                )}
            </div>
            {status === "fallback" && (
                <button
                    type="button"
                    onClick={onRetry}
                    className="flex items-center gap-1 rounded px-2 py-1 font-semibold text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/30"
                >
                    <RefreshCw className="h-3 w-3" />
                    Retry
                </button>
            )}
        </div>
    );
}
