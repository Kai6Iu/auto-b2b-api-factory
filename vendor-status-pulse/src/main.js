// Apify Store Pay-Per-Event (PPE) Actor Entrypoint for AI & Cloud Vendor Status Pulse
import { runPulseScan } from "./pulse.js";

async function main() {
  let Actor;
  try {
    ({ Actor } = await import("apify"));
  } catch {
    const out = await runPulseScan({ vendors: ["openai", "anthropic", "cloudflare"], include30dSlaHistory: false });
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  await Actor.init();
  try {
    const input = (await Actor.getInput()) || {};
    const { results } = await runPulseScan(input, async (eventName, count) => {
      if (typeof Actor.charge === "function") {
        await Actor.charge({ eventName, count });
      }
    });
    await Actor.pushData(results);
  } finally {
    await Actor.exit();
  }
}

if (import.meta.url === `file:///${process.argv[1]?.replace(/\\/g, "/")}` || process.env.APIFY_IS_AT_HOME) {
  await main();
}
