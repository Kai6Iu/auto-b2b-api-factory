# Global Cross-Border Landed Cost, Live ECB FX & HS Tariff Calculator (MCP)

Batch-calculate **2026–2027 cross-border customs duties, US Section 301 surcharges, de minimis eligibility, import VAT/GST, DDP vs. DDU seller net profit, and break-even retail prices** for up to **1,000 SKUs per run** — powered by deterministic rules and live European Central Bank (ECB) FX rates.

## Why E-Commerce Sellers, ERP Pipelines & AI Agents Use This Actor

Cross-border profitability changed dramatically under 2026–2027 trade rules:
- **United States**: Section 321 (\$800) de minimis relief is restricted for China-origin commercial parcels, stacking MFN duty + USTR Section 301 surcharges (7.5% to 50%) + CBP MPF/entry fees.
- **European Union**: Import VAT applies from €0.01 (via IOSS up to €150), with customs duty relief at €150 and preferential EVFTA/EU-Japan EPA reductions.
- **United Kingdom**: £135 intrinsic-value threshold separates point-of-sale UK VAT from full UK Global Tariff (UKGT) clearance.
- **Canada, Australia & Japan**: Handles CUSMA CAD \$150/\$40 thresholds, Australia AUD \$1,000 GST rules, and Japan ¥10,000 category exclusions (knitwear, footwear, bags).

Unlike LLM guesses that hallucinate percentages, this Actor computes every figure in deterministic JavaScript, fetches live ECB exchange rates from Frankfurter (with graceful dated fallback), requires **zero proxies**, and attaches a verifiable **SHA-256 quote digest** to every output row.

## Supported Trade Corridors & HS-6 Categories

- **Origins**: China (`CN`), Vietnam (`VN`), India (`IN`), Mexico (`MX`), Japan (`JP`), Germany (`DE`)
- **Destinations**: United States (`US`), European Union (`EU`), United Kingdom (`UK`), Canada (`CA`), Australia (`AU`), Japan (`JP`)
- **12 High-Volume DTC HS-6 Categories**: Bluetooth speakers (`8518.21`), mechanical keyboards (`8471.60`), lithium power banks (`8507.60`), LED lighting (`9405.42`), cotton T-shirts (`6109.10`), athletic footwear (`6404.11`), ceramic tableware (`6912.00`), insulated flasks (`9617.00`), travel backpacks (`4202.92`), skincare (`3304.99`), baby strollers (`8715.00`), and portable solar panels (`8541.43`).

## Need Sub-100ms Real-Time REST API, Dify/n8n or Claude/Cursor MCP?

Skip Actor cold-start latency with our 24/7 Cloudflare Global Edge REST API on **RapidAPI Hub** (Free tier + **\$4.99/mo PRO**):
- **Subscribe on RapidAPI (\$4.99/mo PRO, Free Tier Included)**: https://rapidapi.com/JackyLiu-boRo32sc0/api/global-landed-cost-hs-tariff-api
- **Free Live Interactive Sourcing Simulator (CN vs VN vs MX vs IN + CSV Export)**: https://kai6iu-pro-apps.pages.dev/tariff-margin-simulator/
- **Official MCP Registry (Zero-Install Streamable HTTP)**: `https://kai6iu-mcp-trade-status.pages.dev/mcp`
- **All 20 Live Developer & AI Agent APIs**: https://kai6iu.github.io/

## Fast, Zero-Proxy Deterministic Engine

- **Speed**: Pure HTTP + deterministic math (no headless browser, no residential proxies), finishing 1,000 SKUs in under 2 seconds.
- **AI Agent & MCP Ready**: Strict JSON input/output schemas work natively with Apify MCP, n8n, Make, Zapier, and automated repricing pipelines.

## Example Input

```json
{
  "useLiveFx": true,
  "minMarginFloorPct": 22,
  "shipments": [
    {
      "skuId": "SPK-01",
      "hsCode": "8518.21",
      "origin": "CN",
      "destination": "US",
      "quantity": 100,
      "fobUnitUsd": 14.5,
      "freightUsd": 185,
      "insuranceUsd": 24,
      "retailUnitUsd": 39.0,
      "incoterm": "DDP"
    }
  ]
}
```

## Example Output Row

```json
{
  "skuId": "SPK-01",
  "ok": true,
  "hsCode": "8518.21",
  "origin": "CN",
  "destination": "US",
  "mfnDutyPct": 0,
  "surchargePct": 7.5,
  "totalDutyUsd": 108.75,
  "totalCustomsChargesUsd": 129.37,
  "landedCostPerUnitUsd": 19.21,
  "netProfitUsd": 1979.03,
  "netMarginPct": 50.74,
  "breakEvenRetailUnitUsd": 18.51,
  "targetMarginRetailUnitUsd": 23.95,
  "deMinimisDutyExempt": false,
  "quoteDigestSha256": "..."
}
```

*Disclaimer: Informational commercial planning reference based on published USITC, EU TARIC, UKGT, CBSA, ABF, and Japan Customs schedules. Not binding customs brokerage advice.*
