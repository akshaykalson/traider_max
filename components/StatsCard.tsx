
"use client";

import { motion } from "framer-motion";
import { TrendingUp, BarChart, Zap, Brain } from "lucide-react";
import { cn } from "../lib/utils";

interface StatsCardProps {
    label: string;
    value: string | number;
    description?: string;
    type: "sentiment" | "technical" | "ai" | "market";
    trend?: "up" | "down" | "neutral";
}

export function StatsCard({ label, value, description, type, trend }: StatsCardProps) {
    const icons = {
        sentiment: <Brain className="h-4 w-4 text-pink-500" />,
        technical: <Zap className="h-4 w-4 text-amber-500" />,
        ai: <TrendingUp className="h-4 w-4 text-purple-500" />,
        market: <BarChart className="h-4 w-4 text-blue-500" />,
    };

    return (
        <motion.div
            whileHover={{ y: -2 }}
            className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-sm"
        >
            <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">{label}</span>
                {icons[type]}
            </div>
            <div className="flex items-baseline gap-2">
                <h4 className="text-xl font-bold dark:text-zinc-100">{value}</h4>
                {trend && (
                    <span className={cn(
                        "text-[10px] font-bold",
                        trend === "up" ? "text-green-500" : trend === "down" ? "text-red-500" : "text-zinc-400"
                    )}>
                        {trend === "up" ? "▲" : trend === "down" ? "▼" : "●"}
                    </span>
                )}
            </div>
            {description && <p className="text-[10px] text-zinc-500 mt-1">{description}</p>}
        </motion.div>
    );
}
