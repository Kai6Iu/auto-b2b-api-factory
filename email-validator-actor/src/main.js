import { Actor } from "apify";
await Actor.init();
const input = (await Actor.getInput()) || {};
const emails = Array.isArray(input.emails) && input.emails.length ? input.emails.slice(0, 100) : ["hello@github.com"];
for (const em of emails) {
  try {
    const r = await fetch("https://kai6iu-api-portal.pages.dev/api/email/v1/verify?email=" + encodeURIComponent(em), { signal: AbortSignal.timeout(15000) });
    const d = await r.json();
    await Actor.pushData({ ...d, realtimeRestApi: "https://rapidapi.com/JackyLiu-boRo32sc0/api/email-validator-disposable-live-mx-spf-dmarc" });
  } catch (e) { await Actor.pushData({ ok: false, email: em, error: String(e?.message || e) }); }
}
await Actor.exit();