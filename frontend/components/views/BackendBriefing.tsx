import { AlertCircle, RefreshCw, Server } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface BackendBriefingProps {
    symbol: string;
    briefing: string | null;
    isLoading: boolean;
    error: string | null;
    onRetry: () => void;
}

export function BackendBriefing({
    symbol,
    briefing,
    isLoading,
    error,
    onRetry,
}: BackendBriefingProps) {
    return (
        <section className="mb-8 overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <header className="flex items-center justify-between border-b border-zinc-100 px-6 py-4 dark:border-zinc-800">
                <div className="flex items-center gap-3">
                    <Server className="h-4 w-4 text-purple-500" />
                    <div>
                        <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                            Local RAG briefing: {symbol}
                        </h2>
                        <p className="text-xs text-zinc-500">LangGraph tools, SEC retrieval, and local Ollama synthesis</p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={onRetry}
                    disabled={isLoading}
                    title="Refresh briefing"
                    aria-label={`Refresh ${symbol} briefing`}
                    className="rounded-md p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-purple-600 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-zinc-800"
                >
                    <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
                </button>
            </header>

            <div className="min-h-36 px-6 py-5" aria-live="polite">
                {isLoading && (
                    <div className="space-y-3" aria-label="Loading backend briefing">
                        <div className="h-4 w-2/3 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
                        <div className="h-4 w-full animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
                        <div className="h-4 w-5/6 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
                    </div>
                )}

                {!isLoading && error && (
                    <div className="flex items-start gap-3 text-sm text-red-700 dark:text-red-300">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <div>
                            <p className="font-semibold">Briefing request failed</p>
                            <p className="mt-1 text-xs opacity-80">{error}</p>
                        </div>
                    </div>
                )}

                {!isLoading && !error && briefing && (
                    <ReactMarkdown
                        components={{
                            h2: ({ children }) => <h3 className="mb-4 text-lg font-bold">{children}</h3>,
                            p: ({ children }) => <p className="mb-3 text-sm leading-6 text-zinc-600 last:mb-0 dark:text-zinc-300">{children}</p>,
                            strong: ({ children }) => <strong className="font-bold text-zinc-900 dark:text-zinc-100">{children}</strong>,
                        }}
                    >
                        {briefing}
                    </ReactMarkdown>
                )}
            </div>
        </section>
    );
}
