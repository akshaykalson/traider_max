
import { cn } from "../lib/utils";

export type TabValue = "overview" | "financials" | "analysis";

interface TabsProps {
    activeTab: TabValue;
    onTabChange: (tab: TabValue) => void;
}

const TABS: { label: string; value: TabValue }[] = [
    { label: "Overview", value: "overview" },
    { label: "Analysis", value: "analysis" },
    { label: "Financial Data", value: "financials" },
];

export function Tabs({ activeTab, onTabChange }: TabsProps) {
    return (
        <div className="flex gap-4 overflow-x-auto border-b border-zinc-100 bg-white px-4 dark:border-zinc-800 dark:bg-zinc-950 md:gap-8 md:px-8">
            {TABS.map((tab) => (
                <button
                    key={tab.value}
                    onClick={() => onTabChange(tab.value)}
                    className={cn(
                        "pb-3 pt-4 text-sm font-medium transition-all relative",
                        activeTab === tab.value
                            ? "text-purple-600 dark:text-purple-400"
                            : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                    )}
                >
                    {tab.label}
                    {activeTab === tab.value && (
                        <span className="absolute bottom-0 left-0 w-full h-[2px] bg-purple-600 dark:bg-purple-400 rounded-t-full" />
                    )}
                </button>
            ))}
        </div>
    );
}
