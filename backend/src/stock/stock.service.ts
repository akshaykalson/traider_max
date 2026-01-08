
import { Injectable, NotFoundException } from '@nestjs/common';

// Duplicate interfaces for now, shared lib would be ideal in a monorepo
export class StockProfile {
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

@Injectable()
export class StockService {
    private readonly stocks: StockProfile[] = [
        {
            symbol: "AAPL",
            name: "Apple Inc.",
            price: 178.25,
            change: 2.45,
            changePercent: 1.39,
            description: "Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories worldwide.",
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
            description: "Microsoft Corporation develops, licenses, and supports software, services, devices, and solutions worldwide.",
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
            description: "Alphabet Inc. offers various products and platforms in the United States, Europe, the Middle East, Africa, the Asia-Pacific, Canada, and Latin America.",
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
            description: "Tesla, Inc. designs, develops, manufactures, leases, and sells electric vehicles, and energy generation and storage systems.",
            marketCap: "550.4B",
            peRatio: "42.30",
            volume: "95.2M",
            high52Week: "$299.29",
            low52Week: "$152.37",
            sector: "Automotive"
        }
    ];

    findAll(): StockProfile[] {
        return this.stocks;
    }

    findOne(symbol: string): StockProfile {
        const stock = this.stocks.find(s => s.symbol === symbol);
        if (!stock) {
            throw new NotFoundException(`Stock with symbol ${symbol} not found`);
        }
        return stock;
    }

    async getAiBriefing(symbol: string): Promise<{ briefing: string }> {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        return {
            briefing: `## ${symbol} AI Briefing\n\n**Analysis**:\n\n${symbol} continues to show strong market presence... (This is a mock response from the backend server).`
        };
    }
}
