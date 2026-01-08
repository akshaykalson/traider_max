
import { Controller, Get, Param } from '@nestjs/common';
import { StockService, StockProfile } from './stock.service';

@Controller('stock')
export class StockController {
    constructor(private readonly stockService: StockService) { }

    @Get()
    getAllStocks(): StockProfile[] {
        return this.stockService.findAll();
    }

    @Get(':symbol')
    getStock(@Param('symbol') symbol: string): StockProfile {
        return this.stockService.findOne(symbol);
    }

    @Get(':symbol/briefing')
    async getBriefing(@Param('symbol') symbol: string) {
        return this.stockService.getAiBriefing(symbol);
    }
}
