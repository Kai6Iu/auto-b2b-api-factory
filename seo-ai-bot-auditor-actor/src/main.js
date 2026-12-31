import { Actor } from "apify";
await Actor.init();
const input = (await Actor.getInput()) || {};
const urls = Array.isArray(input.urls) && input.urls.length ? input.urls.slice(0, 50) : ["https://example.com"];
for (const u of urls) {
  try {
    const r = await fetch("https://kai6iu-api-suite.pages.dev/api/seo/v1/audit?url=" + encodeURIComponent(u), { signal: AbortSignal.timeout(15000) });
    const d = await r.json();
    await Actor.pushData({ ...d, realtimeRestApi: "https://rapidapi.com/JackyLiu-boRo32sc0/api/on-page-seo-audit-sitemap-xml-parser-ai-bot-checker" });
  } catch (e) { await Actor.pushData({ ok: false, url: u, error: String(e?.message || e) }); }
}
await Actor.exit();