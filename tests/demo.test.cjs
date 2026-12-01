const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createDemoWorkspace } = require("../.test-build/lib/demo-workspace.js");
const { STOCKS } = require("../.test-build/lib/mockData.js");
const { askStockQuestion, getDemoAnalysis, searchSecurities } = require("../.test-build/lib/api.js");
const symbols = (workspace) => workspace.list().map((stock) => stock.symbol);

test("each visitor starts fresh and changes never affect another visitor", () => {
    const alice = createDemoWorkspace(STOCKS);
    const bob = createDemoWorkspace(STOCKS);
    alice.remove("AAPL");
    alice.add("TSLA");
    assert.deepEqual(symbols(alice), ["MSFT", "TSLA"]);
    assert.deepEqual(symbols(bob), ["AAPL", "MSFT"]);
    assert.deepEqual(symbols(createDemoWorkspace(STOCKS)), ["AAPL", "MSFT"]);
});

test("reset restores defaults; returned objects cannot change the catalog", () => {
    const workspace = createDemoWorkspace(STOCKS);
    const before = STOCKS[0].ratioDashboard.growth.score;
    workspace.list()[0].ratioDashboard.growth.score = -1;
    workspace.remove("aapl");
    workspace.remove("msft");
    assert.deepEqual(symbols(workspace), []);
    workspace.reset();
    assert.deepEqual(symbols(workspace), ["AAPL", "MSFT"]);
    assert.equal(workspace.list()[0].ratioDashboard.growth.score, before);
    assert.equal(STOCKS[0].ratioDashboard.growth.score, before);
});

test("search, add, duplicate prevention, and unknown tickers", () => {
    const workspace = createDemoWorkspace(STOCKS);
    assert.equal(workspace.search("tesla")[0].in_watchlist, false);
    workspace.add("tsla");
    workspace.add("TSLA");
    assert.equal(symbols(workspace).filter((symbol) => symbol === "TSLA").length, 1);
    assert.equal(workspace.search("TSLA")[0].in_watchlist, true);
    assert.deepEqual(workspace.search("unknown"), []);
    assert.throws(() => workspace.add("UNKNOWN"), /includes AAPL/);
});

test("reports and chat are labeled samples, stock-specific, and work without fetch", async () => {
    const originalFetch = global.fetch;
    global.fetch = () => { throw new Error("Demo must not call a backend"); };
    try {
        for (const stock of STOCKS) {
            const report = getDemoAnalysis(stock);
            assert.equal(report.symbol, stock.symbol);
            assert.equal(report.model, "preset-demo");
            assert.ok(report.report.summary.length > 50);
            assert.ok(report.report.red_flags.length > 0);
            assert.ok(stock.metricHistory.find((metric) => metric.metric === "Price").data.length > 0);
            const answer = await askStockQuestion(stock.symbol, "What are the risks?");
            assert.match(answer.answer, /Preset demo answer/);
            assert.ok(answer.answer.includes(stock.symbol));
            assert.ok(answer.answer.includes(report.report.red_flags[0]));
        }
        const answer = await askStockQuestion("TSLA", "current price");
        assert.ok(answer.answer.includes(STOCKS.find((stock) => stock.symbol === "TSLA").price.toFixed(2)));
        const unsupported = await askStockQuestion("AAPL", "Write me a poem");
        assert.match(unsupported.answer, /preset information/);
        assert.equal((await searchSecurities("Microsoft"))[0].symbol, "MSFT");
    } finally { global.fetch = originalFetch; }
});

test("cancelled queries do not return answers", async () => {
    const controller = new AbortController();
    controller.abort();
    await assert.rejects(searchSecurities("Apple", controller.signal), { name: "AbortError" });
    await assert.rejects(askStockQuestion("AAPL", "summary", controller.signal), { name: "AbortError" });
});
