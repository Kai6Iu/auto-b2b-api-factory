import { Actor } from "apify";

await Actor.init();
const input = (await Actor.getInput()) || {};
const urls = Array.isArray(input.urls) && input.urls.length ? input.urls.slice(0, 50) : ["https://example.com"];
const maxChars = Number(input.maxChars || 20000);

for (const rawUrl of urls) {
  const endpoint = `https://kai6iu-api-suite.pages.dev/api/markdown/v1/extract?url=${encodeURIComponent(rawUrl)}&maxChars=${encodeURIComponent(maxChars)}`;
  try {
    const res = await fetch(endpoint, { signal: AbortSignal.timeout(15000) });
    const data = await res.json();
    await Actor.pushData({ ...data, realtimeRestApi: "https://rapidapi.com/JackyLiu-boRo32sc0/api/url-to-clean-markdown-ai-article-extractor-api" });
  } catch (e) {
    await Actor.pushData({ ok: false, url: rawUrl, error: String(e?.message || e) });
  }
}

await Actor.exit();
