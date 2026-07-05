# trAIder US Equity Data Sourcing Blueprint

Last verified: 2026-06-27

## Decision Summary

Use a multi-source architecture. No single free source legally and reliably supplies every field shown by the application.

1. **SEC EDGAR** is the source of record for US company filings, structured XBRL facts, statements, filing metadata, and filing documents.
2. **Twelve Data Basic** is the selected capstone source for quotes and OHLCV bars. Its free tier covers all listed US symbols using real-time venues representing about 5% of US trading volume, while end-of-day data available after midnight covers the full market. It is licensed data, not open data.
3. **GDELT** is the recommended open source for discovering company news and storing article metadata. Alpaca News is an optional, easier licensed feed supplied by Benzinga.
4. **Wikidata** can fill non-financial metadata gaps such as founding date and website. Its structured data is CC0, but values must retain references and be validated.
5. **TradingView must not be scraped or used as a data API.** It is a product and feature benchmark. Its market data is licensed for display-only use and its terms prohibit automated processing and products based on TradingView content.
6. **Do not install a separate vector database yet.** Store structured facts, prices, and computed ratios in PostgreSQL. Add pgvector to the same database only when filing text has been parsed, chunked, and embedded.

This is a technical architecture recommendation, not legal advice. Provider redistribution terms must be reviewed before making the application public.

## What TradingView Covers

TradingView's visible stock experience includes:

- Security metadata: symbol, listing, exchange, country, sector, industry, issuer, website, headquarters, employees, founding date, identifiers, and IPO date.
- Market data: latest price, price changes over many windows, volume, turnover, beta, gaps, OHLCV charts, quotes, and corporate actions.
- Financial statements: income statement, balance sheet, cash flow, annual, quarterly, semiannual, and TTM periods.
- Fundamentals: per-share data, dividends, earnings, revenue, margins, growth, leverage, liquidity, and valuation multiples.
- Technicals: moving averages, RSI, MACD, oscillators, volatility indicators, pivots, patterns, and aggregate ratings.
- Other licensed data: analyst forecasts and price targets, news, SEC documents, options, bonds, and related instruments.

TradingView states that its default US stock data is provided by Cboe and that primary NASDAQ, NYSE, or ARCA real-time data requires exchange subscriptions. Its stock pages also attribute selected reference data to FactSet and SEC documents to Quartr. Exact TradingView parity therefore cannot be reproduced from open SEC data alone.

Use these pages only to understand product coverage:

- [TradingView stock screener data categories](https://www.tradingview.com/support/solutions/43000718866-tradingview-stock-screener-trade-smarter-not-harder/)
- [TradingView financial data periods and categories](https://www.tradingview.com/support/solutions/43000543506-how-to-access-financial-data-on-tradingview/)
- [TradingView AAPL overview](https://www.tradingview.com/symbols/NASDAQ-AAPL/)
- [TradingView AAPL technicals](https://www.tradingview.com/symbols/NASDAQ-AAPL/technicals/)
- [TradingView market data subscriptions](https://www.tradingview.com/support/solutions/43000471705-how-to-purchase-additional-market-data/)
- [TradingView terms restricting non-display and automated use](https://www.tradingview.com/policies/)

## Recommended Source Stack

| Data domain | Primary source | Format and access | Important limitation |
|---|---|---|---|
| Ticker, CIK, exchange mapping | SEC `company_tickers_exchange.json` | Public JSON | SEC says mappings are periodically updated but not guaranteed complete. |
| Filing history and company filing metadata | SEC Submissions API | Public JSON, no API key | Backend only; `data.sec.gov` does not support browser CORS. |
| Standardized company facts | SEC Company Facts API | Public JSON, no API key | Includes standard taxonomy facts applying to the whole entity, not every custom-tagged fact. |
| Broad fundamental backfill | SEC `companyfacts.zip` | Nightly bulk ZIP | Large download; use for a broad universe, not the first four-symbol prototype. |
| Exact face financial statements | SEC Financial Statement Data Sets | Quarterly ZIP containing UTF-8 tab-delimited files | As-filed values can include amendments, duplicates, inconsistencies, and custom tags. |
| Filing documents for future RAG | SEC filing archives via accession number | HTML, inline XBRL, XML, TXT, exhibits | Preserve accession and source URL. Do not treat extracted text as a substitute for the official filing. |
| Quotes and historical bars | Twelve Data Basic | REST JSON/CSV, spreadsheet integration, and up to 8 trial WebSocket symbols | 8 API credits/minute and 800/day. Real-time venues represent about 5% of US volume. Basic is personal, internal, and non-commercial. |
| Full-market end-of-day bars | Twelve Data Basic | REST JSON/CSV, available after 12:00 AM ET on the next trading day | Not suitable for same-session consolidated pricing. |
| Corporate actions | Twelve Data | REST JSON | Confirm endpoint entitlement and public-display rights before deployment. |
| Market-data fallback | Alpaca Market Data Basic | REST/WebSocket and official Python SDK | Higher free rate limits, but free real-time equities are IEX-only. |
| Open news discovery | GDELT DOC/GKG | JSON, CSV, RSS, bulk files | Good for discovery and metadata, not a license to copy full publisher article bodies. |
| Easier licensed stock news | Alpaca News | REST/WebSocket, Benzinga content since 2015 | Store only fields permitted by its terms; review redistribution rights. |
| Founding date, website, supplemental metadata | Wikidata | SPARQL, REST, JSON/CSV/TSV; CC0 structured data | Community-maintained, so retain references and confidence. |
| Optional prototype fallback | Alpha Vantage | JSON/CSV and spreadsheet add-ons | Free service is limited to 25 requests/day and its standard terms are personal, non-commercial. Not selected as the primary architecture. |

Official references:

- [SEC EDGAR APIs](https://www.sec.gov/search-filings/edgar-application-programming-interfaces)
- [SEC Financial Statement Data Sets](https://www.sec.gov/data-research/sec-markets-data/financial-statement-data-sets)
- [SEC Financial Statement Data Set specification](https://www.sec.gov/dera/data/fsds.pdf)
- [SEC ticker and CIK access](https://www.sec.gov/search-filings/edgar-search-assistance/accessing-edgar-data)
- [SEC fair-access guidance](https://www.sec.gov/about/webmaster-faq.htm)
- [Twelve Data individual plans](https://twelvedata.com/pricing)
- [Twelve Data US equity coverage and licensing](https://support.twelvedata.com/en/articles/9935903-us-equities-market-data)
- [Twelve Data API documentation](https://twelvedata.com/docs)
- [Alpaca market data plans](https://docs.alpaca.markets/us/v1.1/docs/about-market-data-api)
- [Alpaca news coverage](https://docs.alpaca.markets/us/docs/historical-news-data)
- [GDELT open data](https://www.gdeltproject.org/data.html)
- [GDELT DOC API](https://blog.gdeltproject.org/gdelt-doc-2-0-api-debuts/)
- [Wikidata access](https://www.wikidata.org/wiki/Help:Data_access)
- [Wikidata CC0 licensing](https://www.wikidata.org/wiki/Wikidata:Licensing)

## Financial Statements as CSV or Excel

Yes, but the best official SEC files are tab-delimited rather than native Excel workbooks.

The quarterly SEC Financial Statement Data Set ZIP contains four relational files:

| File | Meaning |
|---|---|
| `sub.txt` | One row per filing submission, including accession number, CIK, company, form, fiscal period, filing date, SIC, and address metadata. |
| `num.txt` | One row per numeric XBRL fact shown on a primary statement, including concept, period end, duration, unit, value, and accession. |
| `tag.txt` | Standard and company-specific taxonomy tag definitions and labels. |
| `pre.txt` | Statement type and presentation order, including balance sheet, income statement, cash flow, equity, and comprehensive income. |

The files are UTF-8, tab-delimited, newline-terminated, and include lowercase headers. They are already indexed by relational keys such as accession number, tag, taxonomy version, reporting date, duration, unit, statement, and presentation line.

For this application:

1. Ingest the SEC files unchanged into raw staging tables.
2. Resolve each company through CIK, not ticker alone.
3. Normalize SEC and company-specific tags into canonical trAIder concepts.
4. Preserve the original concept, accession, form, filing date, fiscal period, unit, and source URL.
5. Export normalized data on demand as CSV or an `.xlsx` workbook.

Recommended workbook sheets:

- `Company`
- `Income Statement`
- `Balance Sheet`
- `Cash Flow`
- `Ratios`
- `Prices`
- `Filings`
- `Provenance`

For a small watchlist, use the Company Facts API first. Use the quarterly bulk statement files when expanding to hundreds or thousands of companies.

## Current Frontend Data Requirements

### Directly sourced values

| Frontend value | Required raw data | Recommended source |
|---|---|---|
| Symbol, company name, exchange | Ticker, CIK, legal name, exchange | SEC ticker mapping and Submissions API |
| Sector and industry | SIC plus normalized sector taxonomy | SEC SIC, with an internal SIC-to-sector map |
| Headquarters | Business address | SEC Submissions API |
| Founded year and website | Founding date and official website | Wikidata fallback, validated against company filing/site |
| Employee count | Latest annual employee fact or 10-K disclosure | SEC XBRL when available, otherwise filing extraction |
| Company description | Business description section | Latest 10-K Item 1, with a short generated summary stored separately |
| Current price | Latest eligible trade or session quote | Twelve Data |
| Previous close | Previous regular-session daily bar | Twelve Data |
| Change and change percent | Current price and previous close | Derived |
| Session volume | Current/latest daily bar volume | Twelve Data; label as partial-volume intraday |
| 52-week high and low | Full-market adjusted EOD bars over the last 252 sessions | Twelve Data, derived |
| Chart | Timestamped OHLCV bars | Twelve Data |
| News cards | Headline, source, URL, published time, summary/image if licensed | GDELT or Alpaca News |
| Statement tables | Periodized statement facts | SEC XBRL |

The historical price schema must be richer than the current frontend's `{date, price}` shape:

```text
symbol, timestamp, interval, open, high, low, close, adjusted_close,
volume, trade_count, vwap, feed, session, currency, retrieved_at
```

### Minimum canonical statement concepts

SEC issuers can use aliases and custom concepts. Keep a versioned mapping table rather than hard-coding one tag per metric.

| Canonical concept | Common SEC concepts or derivation |
|---|---|
| Revenue | `RevenueFromContractWithCustomerExcludingAssessedTax`, fallback `SalesRevenueNet` |
| Cost of revenue | `CostOfRevenue`, fallback relevant cost-of-goods/services tags |
| Gross profit | `GrossProfit`, or revenue minus cost of revenue |
| Operating income | `OperatingIncomeLoss` |
| Pretax income | `IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest` and aliases |
| Tax expense | `IncomeTaxExpenseBenefit` |
| Net income | `NetIncomeLoss` |
| Diluted EPS | `EarningsPerShareDiluted` |
| Diluted weighted shares | `WeightedAverageNumberOfDilutedSharesOutstanding` |
| Point-in-time common shares | `EntityCommonStockSharesOutstanding` from the DEI taxonomy |
| Employees | `EntityNumberOfEmployees` when tagged, otherwise extract and verify the latest 10-K disclosure |
| Cash | `CashAndCashEquivalentsAtCarryingValue` and compatible cash/current-investment aliases |
| Current assets | `AssetsCurrent` |
| Inventory | `InventoryNet` |
| Total assets | `Assets` |
| Current liabilities | `LiabilitiesCurrent` |
| Total liabilities | `Liabilities` |
| Equity | `StockholdersEquity`, with non-controlling-interest variant when appropriate |
| Current debt | `LongTermDebtCurrent` plus short-term borrowings where applicable |
| Non-current debt | `LongTermDebtNoncurrent` |
| Operating cash flow | `NetCashProvidedByUsedInOperatingActivities` |
| Investing cash flow | `NetCashProvidedByUsedInInvestingActivities` |
| Financing cash flow | `NetCashProvidedByUsedInFinancingActivities` |
| Capital expenditure | `PaymentsToAcquirePropertyPlantAndEquipment` and issuer-specific equivalents |
| Depreciation and amortization | `DepreciationDepletionAndAmortization` and components |
| Interest expense | `InterestExpenseNonOperating` and compatible aliases |

### Period rules

- Store actual `period_start`, `period_end`, `filed_at`, `fiscal_year`, `fiscal_period`, `form`, and `accession_no`. Do not store generic `q1`, `q2`, `q3`, `q4` columns.
- Keep both annual and quarterly facts.
- TTM duration values are the sum of the latest four discrete quarters.
- A 10-Q can contain both quarter-only and year-to-date facts. Select facts by start/end duration and SEC frame, not only by filing form.
- When a fiscal-year filing contains annual data but no discrete Q4 fact, derive Q4 as fiscal year minus the first three discrete quarters and mark it `derived=true`.
- Preserve restatements as separate fact versions. Select the latest filed fact for display while keeping the original accession history.
- Never combine facts with different units, scopes, segments, or consolidation contexts without an explicit rule.

## Metric Calculation Map

All calculated values should store `as_of`, `window`, `formula_version`, input fact IDs, source timestamps, and whether the value is reported or derived.

### Market and valuation metrics

| Frontend metric | Formula |
|---|---|
| Change | `latest_price - previous_regular_close` |
| Change percent | `change / previous_regular_close * 100` |
| Market capitalization | `latest_price * latest common shares outstanding` |
| P/E ratio | `latest_price / diluted_EPS_TTM`; null when EPS is non-positive |
| Price/Sales | `market_cap / revenue_TTM` |
| Enterprise value | `market_cap + total_debt + preferred_equity + minority_interest - cash_and_equivalents` |
| EV/EBITDA | `enterprise_value / standardized_EBITDA_TTM`; null when EBITDA is non-positive |
| 52-week high/low | Maximum/minimum adjusted daily high/low over the last 252 sessions |

### Profitability and operating metrics

| Frontend metric | Formula |
|---|---|
| Gross margin | `gross_profit_TTM / revenue_TTM * 100` |
| Operating margin | `operating_income_TTM / revenue_TTM * 100` |
| Net margin / net profit margin | `net_income_TTM / revenue_TTM * 100` |
| ROE | `net_income_TTM / average(beginning_equity, ending_equity) * 100` |
| Effective tax rate | `income_tax_expense_TTM / pretax_income_TTM` |
| NOPAT | `operating_income_TTM * (1 - effective_tax_rate)` |
| Invested capital | `total_debt + equity - cash_and_equivalents` |
| ROIC | `NOPAT / average(beginning_invested_capital, ending_invested_capital) * 100` |
| Asset turnover | `revenue_TTM / average(beginning_assets, ending_assets)` |
| Inventory turnover | `cost_of_revenue_TTM / average(beginning_inventory, ending_inventory)` |
| Free cash flow | `operating_cash_flow - capital_expenditure` |
| Standardized EBITDA | `EBIT + depreciation_and_amortization`; keep issuer-reported adjusted EBITDA separate |

### Growth, leverage, and liquidity metrics

| Frontend metric | Formula |
|---|---|
| Revenue growth YoY | `(revenue_TTM / revenue_prior_TTM - 1) * 100` |
| Revenue 3Y CAGR | `((latest_annual_revenue / annual_revenue_3Y_ago)^(1/3) - 1) * 100` |
| EPS growth YoY | `(diluted_EPS_TTM / diluted_EPS_prior_TTM - 1) * 100`, only when comparison is meaningful |
| EPS 3Y CAGR | CAGR on positive annual diluted EPS values; otherwise null with a reason code |
| FCF growth | `(FCF_TTM / FCF_prior_TTM - 1) * 100`, with explicit handling for sign changes |
| Debt to equity | `total_debt / total_equity` |
| Net debt to EBITDA | `(total_debt - cash_and_equivalents) / EBITDA_TTM` |
| Interest coverage | `EBIT_TTM / interest_expense_TTM` |
| Current ratio | `current_assets / current_liabilities` |

### Technical and risk metrics

Use adjusted regular-session daily closes unless a metric explicitly requires raw prices.

| Frontend metric | Formula and window |
|---|---|
| Price vs 50-day MA | `(latest_adjusted_close / SMA50 - 1) * 100` |
| Price vs 200-day MA | `(latest_adjusted_close / SMA200 - 1) * 100` |
| RSI (14) | Wilder RSI on 14 daily adjusted-close changes |
| MACD | EMA(12) minus EMA(26), signal EMA(9), and histogram `MACD - signal` |
| Beta (5Y) | Covariance of weekly stock and benchmark returns divided by benchmark variance over five years; benchmark should be versioned, initially SPY |
| Max drawdown | Minimum of `adjusted_close / running_peak - 1` over the selected window |
| Volatility | Standard deviation of daily log returns times `sqrt(252)`; initially use a one-year window |

### Values that are models, not downloaded facts

| Frontend value | Required treatment |
|---|---|
| DCF value | Calculate from a versioned forecast model. Store FCF forecast, WACC, terminal growth, horizon, and sensitivity cases. |
| Margin of safety | `(intrinsic_value - market_price) / intrinsic_value * 100` |
| Comparable analysis | Calculate from an explicit peer set and selected median multiples. Store peer membership and date. |
| Analyst price target | Requires a licensed analyst-consensus provider. Do not infer it from SEC data or scrape TradingView. |
| Scorecards | Derived product logic. Start with documented fixed thresholds, then move to sector percentile scores. |
| Green/red flags | Deterministic rule outputs backed by metric IDs before an LLM summarizes them. |
| Eos analysis and market pulse | LLM-generated text whose evidence list references metric IDs, filings, and article IDs. |

## Storage Design

PostgreSQL should be the source of truth. Daily and minute bars can use native range partitioning by timestamp. Use Parquet files for immutable analytical snapshots and bulk exports, not as the application's transactional database.

### Core tables

```text
companies
  id, cik, legal_name, sic, sector, industry, business_description,
  founded_on, website, employee_count, headquarters, updated_at

securities
  id, company_id, symbol, exchange, asset_class, currency,
  active_from, active_to

provider_symbols
  security_id, provider, provider_symbol, feed, valid_from, valid_to

quotes
  security_id, observed_at, last_price, bid, ask, previous_close,
  session_volume, feed, source_payload_id

price_bars
  security_id, interval, timestamp, open, high, low, close,
  adjusted_close, volume, trade_count, vwap, feed, adjustment

corporate_actions
  security_id, action_type, ex_date, record_date, payable_date,
  amount, ratio, source

filings
  id, company_id, accession_no, form, filed_at, period_end,
  fiscal_year, fiscal_period, primary_document_url, raw_path

xbrl_facts
  id, filing_id, taxonomy, concept, canonical_concept, unit,
  value, period_start, period_end, instant, fiscal_year,
  fiscal_period, segment_json, reported, derived, source_context

statement_lines
  filing_id, statement_type, canonical_concept, label,
  presentation_order, xbrl_fact_id

metric_values
  company_id, security_id, metric_code, value, unit, as_of,
  window, formula_version, input_fact_ids, input_bar_range

news_articles
  id, provider, external_id, published_at, source, headline,
  summary, url, image_url, symbols, language, rights_class

raw_payloads
  id, provider, endpoint, retrieved_at, checksum, storage_path
```

### Future RAG tables

```text
documents
  id, company_id, filing_id, document_type, title, source_url,
  published_at, checksum, parser_version

document_chunks
  id, document_id, section, sequence, content, token_count,
  page_or_anchor, embedding_model, embedding
```

[pgvector](https://github.com/pgvector/pgvector) is appropriate later because it keeps vectors next to company, filing, section, date, and source metadata and supports exact search, HNSW, IVFFlat, and hybrid PostgreSQL full-text search.

## Structured Data and RAG Must Stay Separate

Vector retrieval is not the correct primary mechanism for prices, statements, or ratios.

- "What was Apple's Q2 revenue?" should be answered with a SQL/tool query against XBRL facts.
- "How did management explain the margin decline?" should retrieve relevant 10-Q or 10-K sections with RAG.
- "Does the explanation agree with the numbers?" should combine SQL facts and filing chunks, then run a grounded synthesis step.

The first RAG corpus should be SEC documents because they have stable identifiers, dates, sections, and company provenance. Chunk by semantic filing sections such as Item 1, Item 1A, Item 7, and financial-note headings. Keep tables separate from narrative chunks.

For news, store licensed metadata and provider summaries. Do not copy full publisher articles into the vector store unless the chosen provider explicitly licenses that use.

## Ingestion Architecture

```mermaid
flowchart LR
    SEC["SEC EDGAR APIs and bulk files"] --> RAW["Immutable raw payloads"]
    MARKET["Twelve Data quotes and OHLCV"] --> RAW
    NEWS["GDELT or Alpaca News"] --> RAW
    WIKI["Wikidata metadata fallback"] --> RAW

    RAW --> NORMALIZE["Validation and canonical mapping"]
    NORMALIZE --> PG["PostgreSQL facts and time series"]
    PG --> METRICS["Versioned metric engine"]
    METRICS --> API["FastAPI read models"]
    PG --> API
    API --> UI["Next.js dashboard"]

    RAW --> PARSER["Filing parser"]
    PARSER --> DOCS["Sectioned filing documents"]
    DOCS --> EMBED["Embedding job"]
    EMBED --> VECTOR["PostgreSQL plus pgvector"]
    VECTOR --> RAG["Grounded retrieval pipeline"]
    PG --> RAG
    RAG --> API
```

## Provider Interfaces

Keep external providers behind application-owned interfaces so a free feed can be replaced without changing API routes or frontend models.

```text
SecurityMasterProvider
  list_securities(), resolve_symbol(), get_company_metadata()

MarketDataProvider
  get_snapshot(), get_bars(), stream_quotes(), get_corporate_actions()

FilingProvider
  list_filings(), get_company_facts(), download_filing()

NewsProvider
  list_company_news()
```

Every returned record must include provider, original symbol or CIK, source URL or endpoint, source timestamp, retrieval timestamp, feed or entitlement, and raw-payload checksum.

## Refresh Schedule for the First Version

| Job | Initial schedule |
|---|---|
| SEC ticker/CIK mapping | Daily |
| SEC submissions for watched companies | Every 15 minutes during EDGAR operating periods, within SEC fair-access limits |
| Company facts | After a new 10-K, 10-Q, or relevant 8-K is detected |
| Historical daily bars | Backfill once, then ingest the full-market EOD update after 12:00 AM ET |
| Quote snapshots | Use one WebSocket connection for the four-symbol watchlist; cache REST fallbacks to stay within 8 credits/minute and 800/day |
| Technical metrics | After each completed daily bar; intraday later if needed |
| Fundamental metrics | After normalized filing facts change |
| GDELT news metadata | Every 15 minutes |
| DCF and scorecards | After fundamentals or market price inputs change |

SEC automated access must identify the application with a descriptive User-Agent and remain at or below the SEC's current maximum of 10 requests per second. Prefer nightly bulk archives for broad backfills.

## What Not to Collect Yet

The current frontend does not require these domains, so postpone them:

- Tick-by-tick trades and full quote history
- Level 2 order books
- Options chains and Greeks
- Bonds and credit curves
- Analyst forecasts and consensus targets
- Social-media sentiment
- Insider and institutional holdings
- Macroeconomic series

Add them only after the core quote, chart, statement, metric, filing, and news pipeline is reliable and tested.

## Implementation Order

1. Add PostgreSQL to Compose and create migrations for companies, securities, raw payloads, filings, XBRL facts, price bars, news, and metric values.
2. Implement the SEC security-master client with CIK-first identity and a compliant User-Agent.
3. Implement SEC Submissions and Company Facts ingestion for AAPL, MSFT, GOOGL, and TSLA.
4. Normalize the statement concepts required by the current frontend and add CSV/XLSX export.
5. Implement a Twelve Data provider for WebSocket quotes and full-market daily OHLCV bars.
6. Replace the frontend random chart and saved statements with backend data.
7. Implement and test the ratio and technical-metric engine with formula versions and provenance.
8. Add GDELT or Alpaca News metadata ingestion and replace static news cards.
9. Parse 10-K and 10-Q narrative sections.
10. Add pgvector, embeddings, retrieval evaluation, and grounded LLM answers only after the parsed corpus exists.

### Current implementation status

Steps 1 through 4 are now implemented for the current frontend universe of AAPL, MSFT, and TSLA:

- PostgreSQL is included in Compose with persistent local storage.
- SEC Submissions and Company Facts are ingested through an identified, rate-limited client.
- The latest five 10-K primary documents per company are cached with accession numbers and SHA-256 checksums.
- Annual statement facts are normalized through a version-one canonical concept map.
- Filing-derived ratios are calculated with formulas and five-year history through `GET /stock/{symbol}/financials`.
- The frontend Financial Data and fundamental ratio views consume the backend response.
- Market-price valuation and technical metrics remain explicitly pending.

The next coding milestone is step 5: implement the selected market-price provider, replace saved quote/chart values, and then calculate valuation and technical metrics from timestamped market data.

### Dynamic security-master and Watch List update

The SEC security-master portion is now implemented beyond the original four-symbol demonstration scope:

- `company_tickers_exchange.json` is synchronized into the `sec_securities` table with ticker, CIK, legal name, exchange, active state, and refresh timestamp.
- Frontend search queries the local PostgreSQL catalogue instead of sending a request to SEC for each keystroke.
- `watchlist_items` persists membership plus ingestion status, filing count, and any filing error.
- Adding an uncached ticker performs an idempotent on-demand import of its latest five 10-K documents and Company Facts.
- Removing a ticker leaves `companies`, `filings`, `financial_facts`, raw SEC payloads, and cached documents intact for provenance and fast re-addition.
- CIK remains the canonical filing identity, including cases where multiple traded share classes map to one SEC registrant.

The SEC mapping is periodically updated and is not guaranteed to cover every security or exchange perfectly, so the catalogue should be treated as the filing-oriented US equity universe rather than a complete tradable-instrument master. A future market-data provider will enrich it with quote eligibility, delisting state, share-class metadata, and symbols that do not have SEC 10-K filings.

### Market analytics and RAG implementation update

Steps 5, 7, 9, and 10 now have a working vertical slice:

- Twelve Data daily adjusted bars, snapshots, and provider timestamps are persisted. The public demo credential is deliberately limited to AAPL; a private key is required for wider Watch List coverage.
- Versioned Python formulas calculate technical and valuation metrics and persist their status. Prices and ratios are not embedded in the vector database.
- Items 1, 1A, 7, 7A, and 8 from cached 10-K HTML are sectioned into 700-word parent windows and 240-word child chunks with overlap and filing provenance.
- Child chunks use local `embeddinggemma` embeddings. PostgreSQL retrieval fuses pgvector cosine similarity with English full-text rank; SQLite tests use a keyword fallback.
- A controlled LangGraph graph always collects financial metrics, technical indicators, and SEC passages before asking local `qwen3.5:4b` for a validated JSON narrative.
- The interactive question endpoint exposes the same three functions as model-selectable tools and returns the executed tool trace and SEC citation records.
- Analysis runs are cached by filing timestamp, market timestamp, and model so unchanged evidence does not trigger another slow generation.

The next data milestone remains company news and broader quote coverage. Add a private Twelve Data key or replace the provider behind the application interface; do not scrape TradingView. Then ingest licensed news metadata before adding a news retrieval tool and RAG evaluation with groundedness, context relevance, answer relevance, latency, and cost metrics.
