import { Actor } from "apify";
await Actor.init();
const input = (await Actor.getInput()) || {};
const syms = Array.isArray(input.symbols) && input.symbols.length ? input.symbols.slice(0, 20) : ["BTC", "ETH"];
const quote = String(input.quote || "USD");
for (const s of syms) {
  try {
    const r = await fetch("https://kai6iu-api-suite.pages.dev/api/crypto/v1/ticker?symbol=" + encodeURIComponent(s) + "&quote=" + encodeURIComponent(quote), { signal: AbortSignal.timeout(15000) });
    const d = await r.json();
    await Actor.pushData({ ...d, realtimeRestApi: "https://rapidapi.com/JackyLiu-boRo32sc0/api/real-time-crypto-ticker-arbitrage-spread-ohlc" });
  } catch (e) { await Actor.pushData({ ok: false, symbol: s, error: String(e?.message || e) }); }
}
await Actor.exit();