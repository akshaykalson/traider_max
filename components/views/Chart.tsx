"use client";

import { useMemo, useSyncExternalStore } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { getChartData, ChartDataPoint, StockProfile } from "../../lib/mockData";
import { cn } from "../../lib/utils";

export function Chart({ stock, hideHeader = false }: { stock: StockProfile, hideHeader?: boolean }) {
    const isClient = useSyncExternalStore(
        () => () => undefined,
        () => true,
        () => false,
    );
    const data = useMemo<ChartDataPoint[]>(() => {
        const storedPrices = stock.metricHistory.find((metric) => metric.metric === "Price")?.data || [];
        return storedPrices.length > 0
            ? storedPrices.map((point) => ({ date: point.period, price: point.value }))
            : getChartData();
    }, [stock.metricHistory]);

    return (
        <div className={cn(
            "bg-white dark:bg-zinc-900/50 p-6 rounded-xl border border-zinc-100 dark:border-zinc-800 shadow-sm h-full",
            hideHeader ? "border-none shadow-none bg-transparent p-0" : ""
        )}>
            {!hideHeader && (
                <h3 className="text-lg font-semibold mb-4 text-zinc-900 dark:text-zinc-100">Price Chart (30D)</h3>
            )}
            <div className="w-full h-full min-h-[300px]">
                {isClient ? <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={300} initialDimension={{ width: 600, height: 400 }}>
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                                <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E4E7" />
                        <XAxis
                            dataKey="date"
                            stroke="#71717A"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            stroke="#71717A"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            domain={['auto', 'auto']}
                            tickFormatter={(val) => `$${val}`}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#fff',
                                borderRadius: '8px',
                                border: '1px solid #E4E4E7',
                                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                            }}
                            itemStyle={{ color: '#18181B', fontWeight: 600 }}
                            formatter={(value: number | string | undefined) => [
                                value == null ? "N/A" : `$${Number(value).toFixed(2)}`,
                                "Price",
                            ]}
                        />
                        <Area
                            type="monotone"
                            dataKey="price"
                            stroke="#8884d8"
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#colorPrice)"
                        />
                    </AreaChart>
                </ResponsiveContainer> : <div className="h-[300px] w-full" aria-hidden="true" />}
            </div>
        </div>
    );
}
