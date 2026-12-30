// Apify Store Pay-Per-Event (PPE) Actor Entrypoint
// Charges event "sku-calculated" once per successfully computed shipment record.
// Works both on Apify Cloud (with `apify` SDK) and in standalone local Node verification mode.

import { calculateShipment, fetchLiveFxRates } from "./engine.js";

export async function runBatch(input, chargeFn = null) {
  const shipments = Array.isArray(input?.shipments) ? input.shipments.slice(0, 1000) : [];
  if (!shipments.length) {
    throw new Error('Input must provide a non-empty "shipments" array.');
  }
  const minMarginFloorPct = Number(input?.minMarginFloorPct ?? 20);
  const fxCtx = input?.useLiveFx === false ? { live: false } : await fetchLiveFxRates();

  const results = [];
  for (const s of shipments) {
    const row = await calculateShipment(s, fxCtx, minMarginFloorPct);
    results.push(row);
    if (row.ok && typeof chargeFn === "function") {
      await chargeFn("sku-calculated", 1);
    }
  }
  return { fxCtx, results };
}

async function main() {
  let Actor;
  try {
    ({ Actor } = await import("apify"));
  } catch {
    // Local dry-run without Apify SDK installed
    const sample = {
      shipments: [
        { skuId: "DEMO-1", hsCode: "8518.21", origin: "CN", destination: "US", quantity: 100, fobUnitUsd: 14.5, freightUsd: 185, insuranceUsd: 24, retailUnitUsd: 39, incoterm: "DDP" },
      ],
      useLiveFx: true,
    };
    const out = await runBatch(sample);
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  await Actor.init();
  try {
    const input = await Actor.getInput();
    const { results } = await runBatch(input, async (eventName, count) => {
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
