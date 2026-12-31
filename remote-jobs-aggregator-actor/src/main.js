import { Actor } from "apify";
await Actor.init();
const input = (await Actor.getInput()) || {};
const q = String(input.query || "engineer"), lim = Number(input.limit || 15);
const r = await fetch("https://kai6iu-api-hub3.pages.dev/api/jobs/v1/search?q=" + encodeURIComponent(q) + "&limit=" + encodeURIComponent(lim), { signal: AbortSignal.timeout(15000) });
const d = await r.json();
for (const j of (d.jobs || [])) await Actor.pushData({ ...j, realtimeRestApi: "https://rapidapi.com/JackyLiu-boRo32sc0/api/global-remote-tech-jobs-aggregator-search-api" });
await Actor.exit();