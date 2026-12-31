/**
 * Kai6Iu 20-API B2B Cloud Suite — Zero-Dependency Node.js 18+ Quickstart
 * Run: RAPIDAPI_KEY="YOUR_KEY" node examples/node_quickstart.mjs
 * Directory: https://kai6iu-api-directory.pages.dev/
 */
const KEY = process.env.RAPIDAPI_KEY || "YOUR_RAPIDAPI_KEY";

async function callRapidApi(host, path, params = {}) {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`https://${host}${path}${qs ? "?" + qs : ""}`, {
    headers: { "x-rapidapi-host": host, "x-rapidapi-key": KEY }
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  return res.json();
}

const [sec, crypto, md, domain] = await Promise.all([
  callRapidApi("us-sec-edgar-company-filings-cik-xbrl-financials.p.rapidapi.com", "/v1/financials", { ticker: "NVDA" }),
  callRapidApi("real-time-crypto-ticker-arbitrage-spread-ohlc.p.rapidapi.com", "/v1/ticker", { symbol: "BTC", quote: "USD" }),
  callRapidApi("url-to-clean-markdown-ai-article-extractor-api.p.rapidapi.com", "/v1/extract", { url: "https://example.com" }),
  callRapidApi("domain-whois-rdap-live-dns-email-security-audit.p.rapidapi.com", "/v1/lookup", { domain: "github.com" })
]);

console.log({ secCompany: sec.companyName, btcConsensus: crypto.consensusPrice, mdTokens: md.estimatedTokens, domainGrade: domain.emailSecurity?.securityGrade });
