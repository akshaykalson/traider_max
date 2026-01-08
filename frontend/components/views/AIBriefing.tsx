
import ReactMarkdown from "react-markdown";
import { StockProfile, MOCK_BRIEFING } from "../../lib/mockData";
import { Sparkles, RefreshCw } from "lucide-react";
import { useState } from "react";

export function AIBriefing({ stock }: { stock: StockProfile }) {
    const [isRefreshing, setIsRefreshing] = useState(false);

    const handleRefresh = () => {
        setIsRefreshing(true);
        setTimeout(() => setIsRefreshing(false), 2000);
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
                    <Sparkles className="h-5 w-5" />
                    <h2 className="text-xl font-semibold">AI Stock Briefing</h2>
                </div>
                <button
                    onClick={handleRefresh}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                >
                    <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                    Refresh
                </button>
            </div>

            <div className="bg-white dark:bg-zinc-900/50 p-8 rounded-xl border border-zinc-100 dark:border-zinc-800 shadow-sm ring-1 ring-purple-100 dark:ring-purple-900/20">
                <div className="prose prose-zinc dark:prose-invert max-w-none prose-headings:font-bold prose-h2:text-xl prose-p:leading-relaxed prose-strong:text-purple-700 dark:prose-strong:text-purple-300">
                    <ReactMarkdown>
                        {MOCK_BRIEFING}
                    </ReactMarkdown>
                </div>

                <div className="mt-8 pt-6 border-t border-zinc-100 dark:border-zinc-800 flex justify-between text-xs text-zinc-400">
                    <span>Model: GPT-4-Turbo</span>
                    <span>Sources: 12 analyzed</span>
                </div>
            </div>
        </div>
    );
}
