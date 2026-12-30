// Pure zero-dependency deterministic Cross-Border Landed Cost, HS-6 Tariff, Section 301,
// De Minimis, DDP/DDU Margin & Live ECB FX Engine. Shared by Apify Actor and Cloudflare Worker.

export const FX_BASELINE_DATE = "2026-12-30";
export const FX_BASELINE_USD = { USD: 1.0, EUR: 0.92, GBP: 0.79, CAD: 1.39, AUD: 1.54, JPY: 152.0, CNY: 7.26 };

export const ORIGINS = {
  CN: { code: "CN", name: "China (Mainland)", usSection301Applies: true, usmcaEligible: false, euPreferential: false },
  VN: { code: "VN", name: "Vietnam", usSection301Applies: false, usmcaEligible: false, euPreferential: true },
  IN: { code: "IN", name: "India", usSection301Applies: false, usmcaEligible: false, euPreferential: false },
  MX: { code: "MX", name: "Mexico", usSection301Applies: false, usmcaEligible: true, euPreferential: true },
  JP: { code: "JP", name: "Japan", usSection301Applies: false, usmcaEligible: false, euPreferential: true },
  DE: { code: "DE", name: "Germany (EU)", usSection301Applies: false, usmcaEligible: false, euPreferential: true },
};

export const DESTINATIONS = {
  US: { code: "US", name: "United States", currency: "USD", valuationBasis: "FOB", vatName: "State Sales Tax (Non-Federal)", vatRatePct: 0.0, deMinimisCurrency: "USD", deMinimisDutyThreshold: 800, deMinimisTaxThreshold: 800, deMinimisCnSuspended: true, mpfRatePct: 0.3464, mpfMinUsd: 32.71, mpfMaxUsd: 634.62, informalEntryFeeUsd: 2.62, brokerageEstimateUsd: 18.0, sourceUrl: "https://hts.usitc.gov/" },
  EU: { code: "EU", name: "European Union (TARIC / IOSS)", currency: "EUR", valuationBasis: "CIF", vatName: "EU Import VAT (Avg Standard)", vatRatePct: 20.0, deMinimisCurrency: "EUR", deMinimisDutyThreshold: 150, deMinimisTaxThreshold: 0, deMinimisCnSuspended: false, mpfRatePct: 0, mpfMinUsd: 0, mpfMaxUsd: 0, informalEntryFeeUsd: 0, brokerageEstimateUsd: 16.0, sourceUrl: "https://trade.ec.europa.eu/access-to-markets/en/home" },
  UK: { code: "UK", name: "United Kingdom (UKGT)", currency: "GBP", valuationBasis: "CIF", vatName: "UK Import VAT", vatRatePct: 20.0, deMinimisCurrency: "GBP", deMinimisDutyThreshold: 135, deMinimisTaxThreshold: 0, deMinimisCnSuspended: false, mpfRatePct: 0, mpfMinUsd: 0, mpfMaxUsd: 0, informalEntryFeeUsd: 0, brokerageEstimateUsd: 15.0, sourceUrl: "https://www.trade-tariff.service.gov.uk/" },
  CA: { code: "CA", name: "Canada (CBSA)", currency: "CAD", valuationBasis: "FOB", vatName: "Federal GST (5%)", vatRatePct: 5.0, deMinimisCurrency: "CAD", deMinimisDutyThreshold: 20, deMinimisTaxThreshold: 20, usmcaDutyThresholdCad: 150, usmcaTaxThresholdCad: 40, deMinimisCnSuspended: false, mpfRatePct: 0, mpfMinUsd: 0, mpfMaxUsd: 0, informalEntryFeeUsd: 0, brokerageEstimateUsd: 14.0, sourceUrl: "https://www.cbsa-asfc.gc.ca/trade-commerce/tariff-tarif/menu-eng.html" },
  AU: { code: "AU", name: "Australia (ABF)", currency: "AUD", valuationBasis: "FOB", vatName: "Australian GST", vatRatePct: 10.0, deMinimisCurrency: "AUD", deMinimisDutyThreshold: 1000, deMinimisTaxThreshold: 0, deMinimisCnSuspended: false, mpfRatePct: 0, mpfMinUsd: 0, mpfMaxUsd: 0, informalEntryFeeUsd: 0, brokerageEstimateUsd: 18.0, sourceUrl: "https://www.abf.gov.au/importing-exporting-and-manufacturing/tariff-classification" },
  JP: { code: "JP", name: "Japan Customs", currency: "JPY", valuationBasis: "CIF", vatName: "Japan Consumption Tax", vatRatePct: 10.0, deMinimisCurrency: "JPY", deMinimisDutyThreshold: 10000, deMinimisTaxThreshold: 10000, deMinimisCnSuspended: false, mpfRatePct: 0, mpfMinUsd: 0, mpfMaxUsd: 0, informalEntryFeeUsd: 0, brokerageEstimateUsd: 12.0, sourceUrl: "https://www.customs.go.jp/english/tariff/index.htm" },
};

export const HS_CATALOG = [
  { hsCode: "8518.21", title: "Portable Bluetooth Speakers", category: "Consumer Electronics", rates: { US: 0.0, EU: 0.0, UK: 0.0, CA: 0.0, AU: 0.0, JP: 0.0 }, usSection301Pct: 7.5, jpDeMinimisExcluded: false },
  { hsCode: "8471.60", title: "Mechanical Keyboards & Input Units", category: "Consumer Electronics", rates: { US: 0.0, EU: 0.0, UK: 0.0, CA: 0.0, AU: 0.0, JP: 0.0 }, usSection301Pct: 25.0, jpDeMinimisExcluded: false },
  { hsCode: "8507.60", title: "Lithium-Ion Power Banks & Battery Packs", category: "Electronics & Energy", rates: { US: 3.4, EU: 2.7, UK: 2.0, CA: 0.0, AU: 5.0, JP: 0.0 }, usSection301Pct: 25.0, jpDeMinimisExcluded: false },
  { hsCode: "9405.42", title: "LED Lighting Fixtures", category: "Home & Lighting", rates: { US: 3.9, EU: 2.7, UK: 2.0, CA: 7.0, AU: 5.0, JP: 0.0 }, usSection301Pct: 25.0, jpDeMinimisExcluded: false },
  { hsCode: "6109.10", title: "Cotton Knitted T-Shirts & Singlets", category: "Apparel", rates: { US: 16.5, EU: 12.0, UK: 12.0, CA: 18.0, AU: 5.0, JP: 7.4 }, usSection301Pct: 7.5, jpDeMinimisExcluded: true },
  { hsCode: "6404.11", title: "Athletic & Running Footwear", category: "Footwear", rates: { US: 20.0, EU: 16.9, UK: 16.0, CA: 18.0, AU: 5.0, JP: 8.0 }, usSection301Pct: 7.5, jpDeMinimisExcluded: true },
  { hsCode: "6912.00", title: "Ceramic Tableware & Kitchenware", category: "Home & Kitchen", rates: { US: 9.8, EU: 5.0, UK: 4.0, CA: 7.0, AU: 5.0, JP: 0.0 }, usSection301Pct: 25.0, jpDeMinimisExcluded: false },
  { hsCode: "9617.00", title: "Vacuum-Insulated Stainless Steel Flasks", category: "Home & Kitchen", rates: { US: 7.2, EU: 6.7, UK: 6.0, CA: 7.5, AU: 5.0, JP: 3.9 }, usSection301Pct: 7.5, jpDeMinimisExcluded: false },
  { hsCode: "4202.92", title: "Travel Backpacks & Carry-On Bags", category: "Bags & Accessories", rates: { US: 17.6, EU: 2.7, UK: 2.0, CA: 11.0, AU: 5.0, JP: 8.0 }, usSection301Pct: 25.0, jpDeMinimisExcluded: true },
  { hsCode: "3304.99", title: "Skincare Creams & Cosmetic Preparations", category: "Beauty & Personal Care", rates: { US: 0.0, EU: 0.0, UK: 0.0, CA: 6.5, AU: 5.0, JP: 0.0 }, usSection301Pct: 25.0, jpDeMinimisExcluded: false },
  { hsCode: "8715.00", title: "Baby Carriages & Strollers", category: "Baby & Family", rates: { US: 4.4, EU: 2.7, UK: 2.0, CA: 8.0, AU: 5.0, JP: 0.0 }, usSection301Pct: 0.0, jpDeMinimisExcluded: false },
  { hsCode: "8541.43", title: "Portable Photovoltaic Solar Panels", category: "Clean Energy", rates: { US: 0.0, EU: 0.0, UK: 0.0, CA: 0.0, AU: 0.0, JP: 0.0 }, usSection301Pct: 50.0, jpDeMinimisExcluded: false },
];

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

export async function fetchLiveFxRates(timeoutMs = 5000) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeoutMs);
  try {
    const res = await fetch("https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR,GBP,CAD,AUD,JPY,CNY", {
      signal: ac.signal,
      headers: { "User-Agent": "LandedCostTariffAPI/1.0" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data && data.rates) {
      return {
        live: true,
        fxDate: data.date || FX_BASELINE_DATE,
        fxRates: { USD: 1.0, ...data.rates },
      };
    }
  } catch {
    // Graceful fallback to dated ECB baseline
  } finally {
    clearTimeout(timer);
  }
  return { live: false, fxDate: FX_BASELINE_DATE, fxRates: { ...FX_BASELINE_USD } };
}

async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(String(text));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function normalizeHs(raw) {
  const s = String(raw || "").trim().replace(/\s+/g, "");
  return /^\d{6}$/.test(s) ? `${s.slice(0, 4)}.${s.slice(4)}` : s;
}

export async function calculateShipment(input, fxCtx, minMarginFloorPct = 20) {
  const skuId = String(input?.skuId || "SKU-DEFAULT").slice(0, 64);
  const hsNorm = normalizeHs(input?.hsCode);
  const item = HS_CATALOG.find((x) => x.hsCode === hsNorm);
  if (!item) return { skuId, ok: false, error: `Unsupported HS-6 code "${input?.hsCode}".` };

  const orig = ORIGINS[String(input?.origin || "").toUpperCase()];
  if (!orig) return { skuId, ok: false, error: `Unsupported origin "${input?.origin}".` };

  const dest = DESTINATIONS[String(input?.destination || "").toUpperCase()];
  if (!dest) return { skuId, ok: false, error: `Unsupported destination "${input?.destination}".` };

  const quantity = Number(input?.quantity ?? 1);
  const fobUnitUsd = Number(input?.fobUnitUsd);
  const freightUsd = Number(input?.freightUsd ?? 0);
  const insuranceUsd = Number(input?.insuranceUsd ?? 0);
  const retailUnitUsd = Number(input?.retailUnitUsd ?? fobUnitUsd * 2.5);
  const paymentFeePct = Number(input?.paymentFeePct ?? 3.4);
  const incoterm = String(input?.incoterm || "DDP").toUpperCase();

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100000) return { skuId, ok: false, error: "quantity must be an integer between 1 and 100,000." };
  if (!Number.isFinite(fobUnitUsd) || fobUnitUsd <= 0) return { skuId, ok: false, error: "fobUnitUsd must be > 0." };
  if (!Number.isFinite(retailUnitUsd) || retailUnitUsd <= 0) return { skuId, ok: false, error: "retailUnitUsd must be > 0." };
  if (incoterm !== "DDP" && incoterm !== "DDU") return { skuId, ok: false, error: 'incoterm must be "DDP" or "DDU".' };

  let mfnDutyPct = item.rates[dest.code];
  if ((dest.code === "US" || dest.code === "CA") && orig.usmcaEligible) mfnDutyPct = 0.0;
  else if (dest.code === "EU" && orig.code === "DE") mfnDutyPct = 0.0;
  else if (dest.code === "EU" && orig.euPreferential && (orig.code === "JP" || orig.code === "VN")) mfnDutyPct = round2(mfnDutyPct * 0.25);

  const surchargePct = dest.code === "US" && orig.usSection301Applies ? item.usSection301Pct : 0.0;
  const deMinimisSuspended = (dest.code === "US" && orig.code === "CN" && dest.deMinimisCnSuspended) || (dest.code === "JP" && item.jpDeMinimisExcluded);

  const fxRates = fxCtx?.fxRates || FX_BASELINE_USD;
  const fxDate = fxCtx?.fxDate || FX_BASELINE_DATE;
  const rateToLocal = fxRates[dest.currency] || 1.0;

  const customsValueUsd = round2(quantity * fobUnitUsd);
  const cifValueUsd = round2(customsValueUsd + freightUsd + insuranceUsd);
  const dutiableBaseUsd = dest.valuationBasis === "CIF" ? cifValueUsd : customsValueUsd;
  const intrinsicLocal = round2(customsValueUsd * rateToLocal);

  const dutyThreshold = dest.code === "CA" && orig.usmcaEligible ? dest.usmcaDutyThresholdCad : dest.deMinimisDutyThreshold;
  const taxThreshold = dest.code === "CA" && orig.usmcaEligible ? dest.usmcaTaxThresholdCad : dest.deMinimisTaxThreshold;

  const deMinimisDutyExempt = !deMinimisSuspended && intrinsicLocal <= dutyThreshold;
  const deMinimisTaxExempt = !deMinimisSuspended && intrinsicLocal <= taxThreshold;

  const baseDutyUsd = deMinimisDutyExempt ? 0 : round2(dutiableBaseUsd * (mfnDutyPct / 100));
  const surchargeDutyUsd = deMinimisDutyExempt ? 0 : round2(dutiableBaseUsd * (surchargePct / 100));
  const totalDutyUsd = round2(baseDutyUsd + surchargeDutyUsd);

  const vatBaseUsd = dest.code === "CA" ? round2(customsValueUsd + totalDutyUsd) : round2(cifValueUsd + totalDutyUsd);
  const importVatUsd = deMinimisTaxExempt ? 0 : round2(vatBaseUsd * (dest.vatRatePct / 100));

  let mpfOrEntryFeeUsd = 0;
  if (dest.code === "US" && !deMinimisDutyExempt) {
    mpfOrEntryFeeUsd = customsValueUsd <= 2500
      ? dest.informalEntryFeeUsd
      : round2(Math.min(dest.mpfMaxUsd, Math.max(dest.mpfMinUsd, customsValueUsd * (dest.mpfRatePct / 100))));
  }
  const brokerageUsd = deMinimisDutyExempt && deMinimisTaxExempt ? 0 : dest.brokerageEstimateUsd;
  const totalCustomsChargesUsd = round2(totalDutyUsd + importVatUsd + mpfOrEntryFeeUsd + brokerageUsd);

  const grossRevenueUsd = round2(quantity * retailUnitUsd);
  const paymentFeeUsd = round2(grossRevenueUsd * (paymentFeePct / 100));
  const sellerCustomsUsd = incoterm === "DDP" ? totalCustomsChargesUsd : 0;
  const totalSellerCostUsd = round2(customsValueUsd + freightUsd + insuranceUsd + sellerCustomsUsd + paymentFeeUsd);
  const landedCostPerUnitUsd = round2(totalSellerCostUsd / quantity);
  const netProfitUsd = round2(grossRevenueUsd - totalSellerCostUsd);
  const netMarginPct = round2((netProfitUsd / grossRevenueUsd) * 100);

  const fixedCost = round2(customsValueUsd + freightUsd + insuranceUsd + sellerCustomsUsd);
  const breakEvenRetailUnitUsd = round2(fixedCost / quantity / Math.max(0.05, 1 - paymentFeePct / 100));
  const floorFrac = Math.min(0.8, Math.max(0, Number(minMarginFloorPct || 0) / 100));
  const targetMarginRetailUnitUsd = round2(fixedCost / quantity / Math.max(0.05, 1 - paymentFeePct / 100 - floorFrac));

  const digest = await sha256Hex(JSON.stringify({
    skuId, hsCode: item.hsCode, origin: orig.code, destination: dest.code, quantity, customsValueUsd, totalDutyUsd, importVatUsd, totalCustomsChargesUsd, fxDate,
  }));

  return {
    skuId,
    ok: true,
    hsCode: item.hsCode,
    productTitle: item.title,
    origin: orig.code,
    destination: dest.code,
    destinationCurrency: dest.currency,
    fxDate,
    fxLive: Boolean(fxCtx?.live),
    fxRateUsdToLocal: rateToLocal,
    incoterm,
    quantity,
    customsValueUsd,
    cifValueUsd,
    mfnDutyPct,
    surchargePct,
    baseDutyUsd,
    surchargeDutyUsd,
    totalDutyUsd,
    importVatUsd,
    mpfOrEntryFeeUsd,
    brokerageUsd,
    totalCustomsChargesUsd,
    grossRevenueUsd,
    paymentFeeUsd,
    totalSellerCostUsd,
    landedCostPerUnitUsd,
    netProfitUsd,
    netMarginPct,
    breakEvenRetailUnitUsd,
    targetMarginRetailUnitUsd,
    meetsMarginFloor: netMarginPct >= Number(minMarginFloorPct || 0),
    deMinimisDutyExempt,
    deMinimisStatus: deMinimisDutyExempt
      ? `Duty-exempt (${intrinsicLocal} ${dest.currency} <= ${dutyThreshold} ${dest.currency})`
      : deMinimisSuspended
        ? `De minimis relief unavailable for ${orig.code}->${dest.code} on HS ${item.hsCode}`
        : `Exceeds threshold (${intrinsicLocal} ${dest.currency} > ${dutyThreshold} ${dest.currency})`,
    sourceUrl: dest.sourceUrl,
    quoteDigestSha256: digest,
  };
}
