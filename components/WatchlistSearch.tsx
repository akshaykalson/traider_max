"use client";

import { Check, LoaderCircle, Plus, Search, X } from "lucide-react";
import { useEffect, useState } from "react";

import { getApiErrorMessage, searchSecurities, SecuritySearchResult } from "../lib/api";

interface WatchlistSearchProps {
    isOpen: boolean;
    onClose: () => void;
    onAddStock: (symbol: string) => Promise<void>;
}

export function WatchlistSearch({ isOpen, onClose, onAddStock }: WatchlistSearchProps) {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<SecuritySearchResult[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [addingSymbol, setAddingSymbol] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!isOpen || !query.trim()) {
            setResults([]);
            setIsSearching(false);
            setError(null);
            return;
        }

        const controller = new AbortController();
        const timeout = window.setTimeout(async () => {
            setIsSearching(true);
            setError(null);
            try {
                setResults(await searchSecurities(query.trim(), controller.signal));
            } catch (searchError) {
                if (!controller.signal.aborted) setError(getApiErrorMessage(searchError));
            } finally {
                if (!controller.signal.aborted) setIsSearching(false);
            }
        }, 250);

        return () => {
            window.clearTimeout(timeout);
            controller.abort();
        };
    }, [isOpen, query]);

    const addStock = async (symbol: string) => {
        setAddingSymbol(symbol);
        setError(null);
        try {
            await onAddStock(symbol);
            setResults((current) => current.map((result) => (
                result.symbol === symbol
                    ? { ...result, in_watchlist: true, filing_status: "importing" }
                    : result
            )));
        } catch (addError) {
            setError(getApiErrorMessage(addError));
        } finally {
            setAddingSymbol(null);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="absolute left-full top-20 z-[100] ml-3 w-[min(22rem,calc(100vw-6rem))] rounded-lg border border-zinc-200 bg-white p-4 shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
            <div className="mb-3 flex items-center justify-between">
                <div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Add to Watch List</h3>
                    <p className="text-[11px] text-zinc-500">Sample catalog: Apple, Microsoft, and Tesla</p>
                </div>
                <button type="button" onClick={onClose} aria-label="Close stock search" className="rounded p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800">
                    <X className="h-4 w-4" />
                </button>
            </div>

            <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                    autoFocus
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="AAPL or Apple"
                    className="w-full rounded-md border border-zinc-200 bg-zinc-50 py-2.5 pl-9 pr-9 text-sm outline-none focus:border-purple-500 dark:border-zinc-700 dark:bg-zinc-950"
                />
                {isSearching && <LoaderCircle className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-purple-500" />}
            </div>

            {error && <p className="mt-3 rounded bg-red-50 p-2 text-xs text-red-700 dark:bg-red-950/30 dark:text-red-300">{error}</p>}

            <div className="mt-3 max-h-80 space-y-1 overflow-y-auto">
                {results.map((result) => {
                    const isAdding = addingSymbol === result.symbol;
                    return (
                        <div key={result.symbol} className="flex items-center gap-3 rounded-md p-2 hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                    <span className="font-mono text-sm font-bold">{result.symbol}</span>
                                    <span className="text-[10px] uppercase text-zinc-400">{result.exchange || "SEC"}</span>
                                </div>
                                <p className="truncate text-xs text-zinc-500">{result.name}</p>
                            </div>
                            <button
                                type="button"
                                disabled={result.in_watchlist || isAdding || addingSymbol !== null}
                                onClick={() => void addStock(result.symbol)}
                                aria-label={result.in_watchlist ? `${result.symbol} is in watch list` : `Add ${result.symbol} to watch list`}
                                className="rounded border border-zinc-200 p-2 text-zinc-500 hover:border-purple-400 hover:text-purple-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700"
                            >
                                {isAdding ? <LoaderCircle className="h-4 w-4 animate-spin" /> : result.in_watchlist ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                            </button>
                        </div>
                    );
                })}
                {!isSearching && query.trim() && results.length === 0 && !error && (
                    <p className="py-6 text-center text-xs text-zinc-400">This demo includes AAPL, MSFT, and TSLA only.</p>
                )}
                {!query.trim() && (
                    <p className="py-6 text-center text-xs text-zinc-400">Type a ticker or company name to search.</p>
                )}
            </div>
        </div>
    );
}
