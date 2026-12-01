import type { StockProfile } from "./mockData";

/** A browser-owned watchlist. No storage, server, accounts, or shared mutations. */
export function createDemoWorkspace(catalog: StockProfile[]) {
    const defaults = catalog.filter((stock) => ["AAPL", "MSFT"].includes(stock.symbol));
    let symbols = defaults.map((stock) => stock.symbol);
    const copy = (stock: StockProfile) => structuredClone({ ...stock, marketDataStatus: "saved" as const });

    return {
        list: () => symbols.map((symbol) => copy(catalog.find((stock) => stock.symbol === symbol)!)),
        search: (query: string) => {
            const term = query.trim().toLowerCase();
            return catalog.filter((stock) => `${stock.symbol} ${stock.name}`.toLowerCase().includes(term))
                .map((stock) => ({
                    cik: "", symbol: stock.symbol, name: stock.name, exchange: stock.exchange,
                    in_watchlist: symbols.includes(stock.symbol), filing_status: "sample",
                }));
        },
        add: (symbol: string) => {
            const stock = catalog.find((item) => item.symbol === symbol.toUpperCase());
            if (!stock) throw new Error("This demo includes AAPL, MSFT, and TSLA only.");
            if (!symbols.includes(stock.symbol)) symbols.push(stock.symbol);
            return copy(stock);
        },
        remove: (symbol: string) => { symbols = symbols.filter((item) => item !== symbol.toUpperCase()); },
        reset: () => { symbols = defaults.map((stock) => stock.symbol); },
    };
}
