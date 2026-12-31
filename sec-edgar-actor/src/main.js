import { Actor } from "apify";

await Actor.init();
const input = (await Actor.getInput()) || {};
const tickers = Array.isArray(input.tickers) && input.tickers.length ? input.tickers.slice(0, 30) : ["AAPL", "MSFT"];
const forms = String(input.forms || "10-K,10-Q,8-K");
const limit = Number(input.filingsLimit || 5);

for (const raw of tickers) {
  const ticker = String(raw || "").trim().toUpperCase();
  if (!ticker) continue;
  try {
    const [compRes, finRes] = await Promise.all([
      fetch(`https://kai6iu-api-suite.pages.dev/api/sec/v1/company?ticker=${encodeURIComponent(ticker)}&forms=${encodeURIComponent(forms)}&limit=${limit}`, { signal: AbortSignal.timeout(15000) }),
      fetch(`https://kai6iu-api-suite.pages.dev/api/sec/v1/financials?ticker=${encodeURIComponent(ticker)}`, { signal: AbortSignal.timeout(15000) })
    ]);
    const company = await compRes.json();
    const financials = await finRes.json();
    await Actor.pushData({
      ok: !!(company.ok && financials.ok),
      ticker,
      cik: company.cik || financials.cik || null,
      name: company.name || financials.companyName || null,
      sicDescription: company.sicDescription || null,
      exchanges: company.exchanges || [],
      metrics: financials.metrics || null,
      recentFilings: company.filings || [],
      realtimeRestApi: "https://rapidapi.com/JackyLiu-boRo32sc0/api/us-sec-edgar-company-filings-cik-xbrl-financials"
    });
  } catch (e) {
    await Actor.pushData({ ok: false, ticker, error: String(e?.message || e) });
  }
}

await Actor.exit();
