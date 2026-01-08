
import { MOCK_NEWS } from "../../lib/mockData";
import { ExternalLink, Clock } from "lucide-react";

export function News() {
    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">Recent News</h3>
            <div className="grid gap-4">
                {MOCK_NEWS.map((item) => (
                    <div
                        key={item.id}
                        className="bg-white dark:bg-zinc-900/50 p-6 rounded-xl border border-zinc-100 dark:border-zinc-800 shadow-sm hover:border-purple-200 dark:hover:border-purple-900 transition-colors group cursor-pointer"
                    >
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-xs font-semibold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20 px-2 py-1 rounded-full">
                                {item.source}
                            </span>
                            <span className="flex items-center text-xs text-zinc-400">
                                <Clock className="w-3 h-3 mr-1" />
                                {item.time}
                            </span>
                        </div>
                        <h4 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                            {item.title}
                        </h4>
                        <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
                            {item.summary}
                        </p>
                        <div className="mt-4 flex justify-end">
                            <ExternalLink className="w-4 h-4 text-zinc-400 group-hover:text-purple-600 transition-colors" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
