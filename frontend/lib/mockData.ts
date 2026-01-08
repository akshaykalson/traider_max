
export interface StockProfile {
    symbol: string;
    name: string;
    price: number;
    change: number;
    changePercent: number;
    description: string;
    marketCap: string;
    peRatio: string;
    volume: string;
    high52Week: string;
    low52Week: string;
    sector: string;
}

export interface NewsItem {
    id: string;
    title: string;
    source: string;
    time: string;
    summary: string;
    url: string;
}

export interface ChartDataPoint {
    date: string;
    price: number;
}

export const STOCKS: StockProfile[] = [
    {
        symbol: "AAPL",
        name: "Apple Inc.",
        price: 178.25,
        change: 2.45,
        changePercent: 1.39,
        description: "Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories worldwide. It also sells various related services. In addition, the company offers iPhone, a line of smartphones; Mac, a line of personal computers; iPad, a line of multi-purpose tablets; and wearables, home, and accessories comprising AirPods, Apple TV, Apple Watch, Beats products, and HomePod.",
        marketCap: "2.85T",
        peRatio: "29.40",
        volume: "52.3M",
        high52Week: "$199.62",
        low52Week: "$164.08",
        sector: "Technology"
    },
    {
        symbol: "MSFT",
        name: "Microsoft Corp.",
        price: 402.12,
        change: 5.67,
        changePercent: 1.43,
        description: "Microsoft Corporation develops, licenses, and supports software, services, devices, and solutions worldwide. The company operates in three segments: Productivity and Business Processes, Intelligent Cloud, and More Personal Computing. Its products include operating systems; cross-device productivity applications; server applications; business solution applications; desktop and server management tools; software development tools; and video games.",
        marketCap: "3.12T",
        peRatio: "36.50",
        volume: "22.1M",
        high52Week: "$420.82",
        low52Week: "$310.20",
        sector: "Technology"
    },
    {
        symbol: "GOOGL",
        name: "Alphabet Inc.",
        price: 155.30,
        change: -1.20,
        changePercent: -0.77,
        description: "Alphabet Inc. offers various products and platforms in the United States, Europe, the Middle East, Africa, the Asia-Pacific, Canada, and Latin America. It operates through Google Services, Google Cloud, and Other Bets segments. The Google Services segment provides products and services, such as ads, Android, Chrome, hardware, Gmail, Google Drive, Google Maps, Google Photos, Google Play, Search, and YouTube.",
        marketCap: "1.95T",
        peRatio: "25.10",
        volume: "28.4M",
        high52Week: "$160.40",
        low52Week: "$120.50",
        sector: "Technology"
    },
    {
        symbol: "TSLA",
        name: "Tesla Inc.",
        price: 175.40,
        change: -3.50,
        changePercent: -1.96,
        description: "Tesla, Inc. designs, develops, manufactures, leases, and sells electric vehicles, and energy generation and storage systems in the United States, China, and internationally. The company operates in two segments, Automotive, and Energy Generation and Storage. It offers Model 3 and Model Y vehicles; and Model S and X vehicles. The company also offers solar energy generation and energy storage products.",
        marketCap: "550.4B",
        peRatio: "42.30",
        volume: "95.2M",
        high52Week: "$299.29",
        low52Week: "$152.37",
        sector: "Automotive"
    }
];

export const MOCK_NEWS: NewsItem[] = [
    {
        id: "1",
        title: "Apple Vision Pro demand higher than expected",
        source: "TechCrunch",
        time: "2 hours ago",
        summary: "Early pre-order data suggests that the demand for Apple's new spatial computing headset is outpacing initial supply chain estimates.",
        url: "#"
    },
    {
        id: "2",
        title: "Analyst upgrades Apple stock to Buy",
        source: "Bloomberg",
        time: "5 hours ago",
        summary: "Noted analyst Dan Ives has raised his price target for AAPL, citing strong services growth and iPhone cycle stability.",
        url: "#"
    },
    {
        id: "3",
        title: "Regulatory challenges in EU for Big Tech",
        source: "Reuters",
        time: "1 day ago",
        summary: "New Digital Markets Act (DMA) compliance deadlines are approaching for gatekeepers including Apple, Google, and Microsoft.",
        url: "#"
    }
];

export const MOCK_BRIEFING = `
## Apple Inc. (AAPL) - Briefing for Traders

**Recent News & Market Sentiment:**

Apple has seen a mixed but generally positive sentiment recently. The most significant news revolves around **AI integration**, with CEO Tim Cook confirming substantial investments and plans for "generative AI" features later this year. This is crucial as investors seek clear AI strategies from tech giants. The **Vision Pro launch** was successful, generating strong initial buzz and setting a new product category, though broader market adoption remains to be seen. Rumors of a **folding iPhone** and new **iPad models** continue to circulate, indicating ongoing product development. Geopolitically, concerns remain regarding **China demand**, particularly with competitive pressure from Huawei.

**Financial Performance & Key Metrics:**

Apple's Q1 2024 (fiscal Q2 2024 results expected in early May) revenue was $119.58 billion, up 2% year-over-year (YoY), beating estimates. Services revenue hit an all-time high of $23.12 billion, up 11% YoY, demonstrating the company's successful diversification beyond hardware. iPhone revenue also showed positive growth. Gross margin stood strong at 45.9%. However, **growth deceleration** in iPhones in some markets and **Mac sales underperformance** are areas to monitor. Apple maintains a massive share buyback program and a consistent dividend, signaling financial strength and returning capital to shareholders.

**Trading Outlook:**
Technically, the stock is consolidating. Traders should watch for a breakout above the $180 resistance or a breakdown below $170 support. The upcoming earnings report and WWDC event will be major catalysts.
`;

export const getChartData = (days: number = 30): ChartDataPoint[] => {
    const data: ChartDataPoint[] = [];
    let price = 175.0;
    const now = new Date();
    for (let i = days; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        // Random walk
        const change = (Math.random() - 0.5) * 5;
        price += change;
        data.push({
            date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
            price: parseFloat(price.toFixed(2))
        });
    }
    return data;
};
