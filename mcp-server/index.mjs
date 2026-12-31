#!/usr/bin/env node
/**
 * Kai6Iu 17-in-1 B2B Micro-API Universal MCP Server (stdio JSON-RPC 2.0)
 * Connects Claude Desktop, Cursor, Windsurf, Antigravity & MCP clients directly
 * to all 17 live production APIs hosted on RapidAPI Hub.
 *
 * Zero external dependencies. Requires Node.js 18+ and RAPIDAPI_KEY env var.
 * Subscribe free or PRO ($2.99-$4.99/mo) at: https://github.com/Kai6Iu/auto-b2b-api-factory
 */
import readline from "node:readline";

const API_KEY = process.env.RAPIDAPI_KEY || "";

const TOOLS = [
  {
    name: "verify_email",
    description: "Validate email syntax, detect 120+ disposable/temp-mail domains, check live MX/SPF/DMARC DNS records & get a 0-100 deliverability score.",
    host: "email-validator-disposable-live-mx-spf-dmarc.p.rapidapi.com",
    path: "/v1/verify",
    inputSchema: { type: "object", required: ["email"], properties: { email: { type: "string", description: "Email address to verify" } } }
  },
  {
    name: "extract_website_metadata",
    description: "Extract OpenGraph, Twitter Cards, favicon, JSON-LD, social links, tech stack & llms.txt from any public URL.",
    host: "website-metadata-opengraph-tech-stack-llms-txt.p.rapidapi.com",
    path: "/v1/extract",
    inputSchema: { type: "object", required: ["url"], properties: { url: { type: "string" } } }
  },
  {
    name: "convert_ecb_currency",
    description: "Convert currencies using live or historical European Central Bank (ECB) exchange rates.",
    host: "live-ecb-currency-converter-iban-tax-id-validator.p.rapidapi.com",
    path: "/v1/convert",
    inputSchema: { type: "object", required: ["from", "to", "amount"], properties: { from: { type: "string" }, to: { type: "string" }, amount: { type: "number" } } }
  },
  {
    name: "validate_iban",
    description: "Validate international bank account numbers (IBAN) across 70+ countries using ISO 13616 MOD-97 checksum.",
    host: "live-ecb-currency-converter-iban-tax-id-validator.p.rapidapi.com",
    path: "/v1/iban",
    inputSchema: { type: "object", required: ["iban"], properties: { iban: { type: "string" } } }
  },
  {
    name: "url_to_markdown",
    description: "Convert any web URL into clean LLM-ready Markdown with word/token counts, headings & links.",
    host: "url-to-clean-markdown-ai-article-extractor-api.p.rapidapi.com",
    path: "/v1/extract",
    inputSchema: { type: "object", required: ["url"], properties: { url: { type: "string" }, maxChars: { type: "integer" } } }
  },
  {
    name: "lookup_domain_whois_dns",
    description: "Query live IANA RDAP WHOIS (availability, registrar, domain age, expiry countdown), Cloudflare DoH DNS & A-F email security score.",
    host: "domain-whois-rdap-live-dns-email-security-audit.p.rapidapi.com",
    path: "/v1/lookup",
    inputSchema: { type: "object", required: ["domain"], properties: { domain: { type: "string" } } }
  },
  {
    name: "add_business_days",
    description: "Add N business days to a date skipping weekends and official national holidays across 115+ countries.",
    host: "global-public-holidays-business-days-calculator.p.rapidapi.com",
    path: "/v1/add-business-days",
    inputSchema: { type: "object", required: ["country", "start", "days"], properties: { country: { type: "string" }, start: { type: "string" }, days: { type: "integer" } } }
  },
  {
    name: "audit_onpage_seo",
    description: "Run an instant 0-100 on-page SEO audit, security header check & robots.txt AI-crawler policy inspection.",
    host: "on-page-seo-audit-sitemap-xml-parser-ai-bot-checker.p.rapidapi.com",
    path: "/v1/audit",
    inputSchema: { type: "object", required: ["url"], properties: { url: { type: "string" } } }
  },
  {
    name: "audit_package_cve",
    description: "Scan npm, PyPI, Cargo, Go or Maven packages against live Google OSV CVE vulnerabilities, latest version & license.",
    host: "open-source-package-cve-vulnerability-license-eol.p.rapidapi.com",
    path: "/v1/audit",
    inputSchema: { type: "object", required: ["ecosystem", "name"], properties: { ecosystem: { type: "string" }, name: { type: "string" }, version: { type: "string" } } }
  },
  {
    name: "lookup_ip_geo_asn",
    description: "Lookup live RIPE NCC IP geolocation, ASN, organization, BGP prefix, cloud/datacenter flag & abuse contacts.",
    host: "live-ip-geolocation-asn-abuse-ai-bot-user-agent.p.rapidapi.com",
    path: "/v1/ip",
    inputSchema: { type: "object", required: ["ip"], properties: { ip: { type: "string" } } }
  },
  {
    name: "get_sec_edgar_financials",
    description: "Fetch official US SEC EDGAR XBRL Revenue, Net Income, Diluted EPS, Total Assets & Cash by stock ticker.",
    host: "us-sec-edgar-company-filings-cik-xbrl-financials.p.rapidapi.com",
    path: "/v1/financials",
    inputSchema: { type: "object", required: ["ticker"], properties: { ticker: { type: "string" } } }
  },
  {
    name: "get_crypto_spot_arbitrage",
    description: "Compare real-time crypto spot prices across Kraken, Coinbase & Bitstamp with live arbitrage spread in USD and bps.",
    host: "real-time-crypto-ticker-arbitrage-spread-ohlc.p.rapidapi.com",
    path: "/v1/ticker",
    inputSchema: { type: "object", required: ["symbol"], properties: { symbol: { type: "string" }, quote: { type: "string" } } }
  },
  {
    name: "search_remote_tech_jobs",
    description: "Search live deduplicated remote engineering, AI, DevOps & design jobs aggregated from Remotive & Jobicy.",
    host: "global-remote-tech-jobs-aggregator-search-api.p.rapidapi.com",
    path: "/v1/search",
    inputSchema: { type: "object", properties: { q: { type: "string" }, category: { type: "string" }, limit: { type: "integer" } } }
  },
  {
    name: "get_weather_aqi_forecast",
    description: "Get real-time weather, 14-day forecast, US/EU Air Quality Index (AQI), PM2.5 & UV index by city name or coordinates.",
    host: "global-weather-forecast-air-quality-aqi-uv-index.p.rapidapi.com",
    path: "/v1/forecast",
    inputSchema: { type: "object", properties: { city: { type: "string" }, lat: { type: "number" }, lon: { type: "number" }, days: { type: "integer" } } }
  },
  {
    name: "parse_rss_podcast_feed",
    description: "Parse any RSS 2.0, Atom or Podcast XML feed into clean structured JSON.",
    host: "universal-rss-atom-podcast-feed-to-clean-json-api.p.rapidapi.com",
    path: "/v1/parse",
    inputSchema: { type: "object", required: ["url"], properties: { url: { type: "string" }, limit: { type: "integer" } } }
  },
  {
    name: "lookup_postal_code",
    description: "Lookup city, state and coordinates for any ZIP/postal code across 60+ countries.",
    host: "global-postal-zip-code-city-geocoding-distance-api.p.rapidapi.com",
    path: "/v1/postal",
    inputSchema: { type: "object", required: ["country", "code"], properties: { country: { type: "string" }, code: { type: "string" } } }
  },
  {
    name: "calculate_landed_cost_tariff",
    description: "Calculate 2026-2027 cross-border customs duties, US Section 301/321, EU IOSS, UK VAT, live ECB FX & DDP net margin.",
    host: "global-landed-cost-hs-tariff-api.p.rapidapi.com",
    path: "/v1/calculate",
    inputSchema: { type: "object", required: ["hsCode", "origin", "destination", "quantity", "fobUnitUsd", "retailUnitUsd"], properties: { hsCode: { type: "string" }, origin: { type: "string" }, destination: { type: "string" }, quantity: { type: "integer" }, fobUnitUsd: { type: "number" }, retailUnitUsd: { type: "number" } } }
  },
  {
    name: "check_ai_cloud_vendor_status",
    description: "Check live operational health, active incidents & 30-day SLA uptime across 21 AI & Cloud vendors (OpenAI, Anthropic, GitHub, Cloudflare, etc.).",
    host: "ai-cloud-vendor-live-status-sla-pulse.p.rapidapi.com",
    path: "/v1/status",
    inputSchema: { type: "object", properties: { vendors: { type: "string", description: "Comma-separated vendor slugs, e.g. openai,anthropic,github,cloudflare" } } }
  },
  {
    name: "lookup_barcode_nutrition",
    description: "Validate EAN-13/UPC-A/GTIN-14 check digits and lookup live product name, brand, Nutri-Score, allergens & nutrition facts per 100g.",
    host: "global-barcode-upc-ean-product-nutrition-lookup-api.p.rapidapi.com",
    path: "/v1/lookup",
    inputSchema: { type: "object", required: ["code"], properties: { code: { type: "string", description: "UPC/EAN barcode digits, e.g. 3017620422003" } } }
  },
  {
    name: "lookup_academic_doi",
    description: "Lookup live CrossRef scholarly metadata, citation count & auto-formatted APA citation by DOI.",
    host: "academic-papers-doi-citations-arxiv-search-api.p.rapidapi.com",
    path: "/v1/doi",
    inputSchema: { type: "object", required: ["doi"], properties: { doi: { type: "string", description: "DOI string, e.g. 10.1038/nature12373" } } }
  },
  {
    name: "redact_pii_and_secrets",
    description: "Detect and redact emails, phones, Luhn credit cards, SSNs, IBANs, JWTs & OpenAI/AWS/GitHub/Stripe API keys before sending prompts to LLMs.",
    host: "llm-pii-redactor-secret-scanner-nlp-readability-api.p.rapidapi.com",
    path: "/v1/redact",
    inputSchema: { type: "object", required: ["text"], properties: { text: { type: "string", description: "Raw text or LLM prompt to redact" } } }
  },
  {
    name: "us_fda_food_drug_recalls",
    description: "Search live official US FDA Class I/II/III food or drug enforcement safety recalls.",
    host: "global-barcode-upc-ean-product-nutrition-lookup-api.p.rapidapi.com",
    path: "/v1/fda-recalls",
    inputSchema: { type: "object", properties: { type: { type: "string", description: "food or drug" }, q: { type: "string" }, limit: { type: "integer" } } }
  },
  {
    name: "us_fda_drug_label",
    description: "Lookup official US FDA drug labels (brand/generic name, active ingredients, warnings & dosage).",
    host: "global-barcode-upc-ean-product-nutrition-lookup-api.p.rapidapi.com",
    path: "/v1/fda-drug",
    inputSchema: { type: "object", required: ["name"], properties: { name: { type: "string", description: "Drug brand or generic name, e.g. advil" }, limit: { type: "integer" } } }
  },
  {
    name: "lookup_book_isbn",
    description: "Validate/convert ISBN-10 and ISBN-13 and fetch live book metadata & cover image from Open Library.",
    host: "academic-papers-doi-citations-arxiv-search-api.p.rapidapi.com",
    path: "/v1/isbn",
    inputSchema: { type: "object", required: ["isbn"], properties: { isbn: { type: "string", description: "ISBN-10 or ISBN-13, e.g. 9780140328721" } } }
  },
  {
    name: "validate_phone_e164",
    description: "Validate and format international phone numbers to E.164 across 49 major economies.",
    host: "llm-pii-redactor-secret-scanner-nlp-readability-api.p.rapidapi.com",
    path: "/v1/phone",
    inputSchema: { type: "object", required: ["number"], properties: { number: { type: "string", description: "Phone number, e.g. +819012345678" }, defaultCountry: { type: "string" } } }
  },
  {
    name: "recent_earthquakes_usgs",
    description: "Query live global seismic earthquakes, magnitudes, coordinates and tsunami alerts from USGS.",
    host: "global-weather-forecast-air-quality-aqi-uv-index.p.rapidapi.com",
    path: "/v1/earthquakes",
    inputSchema: { type: "object", properties: { minMagnitude: { type: "number" }, limit: { type: "integer" } } }
  }
];

function send(msg) { process.stdout.write(JSON.stringify(msg) + "\n"); }

async function handle(req) {
  const { id, method, params } = req;
  if (method === "initialize") {
    return send({ jsonrpc: "2.0", id, result: { protocolVersion: "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "kai6iu-b2b-apis-mcp", version: "2.0.0" } } });
  }
  if (method === "notifications/initialized") return;
  if (method === "tools/list") {
    return send({ jsonrpc: "2.0", id, result: { tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) } });
  }
  if (method === "tools/call") {
    const tool = TOOLS.find((t) => t.name === params?.name);
    if (!tool) return send({ jsonrpc: "2.0", id, error: { code: -32602, message: `Unknown tool: ${params?.name}` } });
    if (!API_KEY) {
      return send({ jsonrpc: "2.0", id, result: { isError: true, content: [{ type: "text", text: "Missing RAPIDAPI_KEY env var. Subscribe free or PRO ($2.99-$4.99/mo) on RapidAPI Hub: https://github.com/Kai6Iu/auto-b2b-api-factory" }] } });
    }
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params?.arguments || {})) if (v !== undefined && v !== null) qs.set(k, String(v));
    const url = `https://${tool.host}${tool.path}${qs.toString() ? "?" + qs.toString() : ""}`;
    try {
      const r = await fetch(url, { headers: { "X-RapidAPI-Key": API_KEY, "X-RapidAPI-Host": tool.host } });
      const text = await r.text();
      return send({ jsonrpc: "2.0", id, result: { isError: !r.ok, content: [{ type: "text", text }] } });
    } catch (e) {
      return send({ jsonrpc: "2.0", id, result: { isError: true, content: [{ type: "text", text: String(e?.message || e) }] } });
    }
  }
  if (id !== undefined) send({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } });
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  if (!line.trim()) return;
  try { handle(JSON.parse(line)); } catch {}
});
