# Auto B2B API & Apify Actor Factory

Zero-fixed-cost, zero-proxy, deterministic B2B Micro-APIs, Streamable HTTP MCP Servers, and Apify Store Pay-Per-Event (PPE) Actors running 24/7 on Cloudflare Workers Free Edge + Apify Cloud.

## Live Products

### 1. Global Cross-Border Landed Cost, Live ECB FX & HS Tariff API (`landed-cost-api/`)
- Deterministic 2026–2027 cross-border customs duty, US Section 301 surcharge, Section 321 / EU €150 IOSS / UK £135 / Canada CUSMA / Australia AUD \$1,000 / Japan ¥10,000 de minimis rules, import VAT/GST, DDP vs. DDU seller net profit, break-even retail price, live Frankfurter ECB FX rates, and SHA-256 quote digests.
- **Apify Actor Path**: `landed-cost-api` (`sku-calculated` Pay-Per-Event pricing)
- **Cloudflare Worker**: REST (`GET /v1/corridors`, `POST /v1/calculate`, `GET /openapi.json`) + Streamable HTTP JSON-RPC 2.0 MCP (`POST /mcp`) + `X-RapidAPI-Proxy-Secret` guard.

### 2. AI & Cloud Vendor Live Status, Incident & SLA Health Pulse (`vendor-status-pulse/`)
- Real-time operational status, active incidents, degraded components, AI fallback routing flag (`fallbackRecommended`), severity score (`0–100`), and trailing 30-day SLA uptime/downtime estimates across **21 verified AI, Cloud, DevOps & SaaS Statuspage JSON APIs** (OpenAI, Anthropic, GitHub, Cloudflare, Vercel, Supabase, Twilio, Shopify, Linear, Notion, Figma, Render, DigitalOcean, npm, Sentry, Discord, Zoom, Dropbox, Bitbucket, Jira, Reddit) + custom HTTPS Statuspages with SSRF protection.
- **Apify Actor Path**: `vendor-status-pulse` (`vendor-checked` Pay-Per-Event pricing)
- **Cloudflare Worker**: REST (`GET /v1/vendors`, `GET/POST /v1/status`, `GET /openapi.json`) + Streamable HTTP JSON-RPC 2.0 MCP (`POST /mcp`) + `X-RapidAPI-Proxy-Secret` guard.

## License

MIT License.
