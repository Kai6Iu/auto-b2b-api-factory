// VendorStatusPulse — Live Multi-Vendor Statuspage v2 Aggregator, AI Fallback Signal & 30-Day SLA Estimator
// 100% official public Statuspage JSON APIs. Zero proxies, zero HTML scraping, zero fragile DOM selectors.

export const BUILTIN_VENDORS = {
  openai: { name: "OpenAI", category: "AI", baseUrl: "https://status.openai.com" },
  anthropic: { name: "Anthropic (Claude)", category: "AI", baseUrl: "https://status.anthropic.com" },
  github: { name: "GitHub", category: "DevTools", baseUrl: "https://www.githubstatus.com" },
  cloudflare: { name: "Cloudflare", category: "Cloud/Edge", baseUrl: "https://www.cloudflarestatus.com" },
  vercel: { name: "Vercel", category: "Cloud/Edge", baseUrl: "https://www.vercel-status.com" },
  supabase: { name: "Supabase", category: "Database", baseUrl: "https://status.supabase.com" },
  twilio: { name: "Twilio", category: "Comms", baseUrl: "https://status.twilio.com" },
  shopify: { name: "Shopify", category: "Commerce", baseUrl: "https://www.shopifystatus.com" },
  linear: { name: "Linear", category: "Productivity", baseUrl: "https://linearstatus.com" },
  notion: { name: "Notion", category: "Productivity", baseUrl: "https://www.notion-status.com" },
  figma: { name: "Figma", category: "Design", baseUrl: "https://status.figma.com" },
  render: { name: "Render", category: "Cloud/Edge", baseUrl: "https://status.render.com" },
  digitalocean: { name: "DigitalOcean", category: "Cloud/Edge", baseUrl: "https://status.digitalocean.com" },
  npm: { name: "npm Registry", category: "DevTools", baseUrl: "https://status.npmjs.org" },
  sentry: { name: "Sentry", category: "Observability", baseUrl: "https://status.sentry.io" },
  discord: { name: "Discord", category: "Comms", baseUrl: "https://discordstatus.com" },
  zoom: { name: "Zoom", category: "Comms", baseUrl: "https://status.zoom.us" },
  dropbox: { name: "Dropbox", category: "Storage", baseUrl: "https://status.dropbox.com" },
  bitbucket: { name: "Atlassian Bitbucket", category: "DevTools", baseUrl: "https://bitbucket.status.atlassian.com" },
  jira: { name: "Atlassian Jira", category: "Productivity", baseUrl: "https://jira-software.status.atlassian.com" },
  reddit: { name: "Reddit", category: "Social/API", baseUrl: "https://www.redditstatus.com" },
};

export const DEFAULT_VENDOR_IDS = ["openai", "anthropic", "github", "cloudflare", "vercel", "supabase", "twilio"];

const SEVERITY_MAP = {
  none: 0,
  maintenance: 20,
  minor: 45,
  major: 80,
  critical: 100,
};

function isSafeHttpsStatusUrl(raw) {
  try {
    const u = new URL(String(raw || "").trim());
    if (u.protocol !== "https:") return false;
    const h = u.hostname.toLowerCase();
    if (h === "localhost" || h.endsWith(".local") || h.endsWith(".internal")) return false;
    if (/^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.|\[?::1\]?|\[?fc|\[?fd|\[?fe80)/i.test(h)) return false;
    return true;
  } catch {
    return false;
  }
}

async function fetchJson(url, timeoutMs = 8000) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ac.signal,
      headers: {
        "Accept": "application/json",
        "User-Agent": "VendorStatusPulse/1.0 (+https://github.com/landedclear-agentic-web)",
      },
    });
    if (!res.ok) {
      return { ok: false, status: res.status, error: `HTTP ${res.status}` };
    }
    const data = await res.json();
    return { ok: true, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, error: err?.name === "AbortError" ? "Timeout" : String(err?.message || err) };
  } finally {
    clearTimeout(timer);
  }
}

function estimate30dSla(incidents) {
  const now = Date.now();
  const windowMs = 30 * 24 * 60 * 60 * 1000;
  const cutoff = now - windowMs;
  const recent = [];
  let downtimeMs = 0;

  for (const inc of Array.isArray(incidents) ? incidents : []) {
    const created = Date.parse(inc?.created_at || "");
    if (!Number.isFinite(created) || created < cutoff) continue;
    recent.push({
      id: inc.id,
      name: inc.name,
      impact: inc.impact || "none",
      status: inc.status || "unknown",
      createdAt: inc.created_at,
      resolvedAt: inc.resolved_at || null,
      shortlink: inc.shortlink || null,
    });
    if (inc.impact === "minor" || inc.impact === "major" || inc.impact === "critical") {
      const end = inc.resolved_at ? Date.parse(inc.resolved_at) : now;
      if (Number.isFinite(end) && end > created) {
        // Weight minor partial degradation at 50% and major/critical at 100%
        const weight = inc.impact === "minor" ? 0.5 : 1.0;
        downtimeMs += (end - created) * weight;
      }
    }
  }

  const totalMinutes = 30 * 24 * 60;
  const downtimeMin = Math.round((downtimeMs / 60000) * 10) / 10;
  const boundedDowntime = Math.min(totalMinutes, downtimeMin);
  const uptimePct = Math.round(((totalMinutes - boundedDowntime) / totalMinutes) * 10000) / 10000;

  return {
    recent30dIncidentCount: recent.length,
    estimated30dDowntimeMinutes: boundedDowntime,
    estimated30dUptimePct: uptimePct,
    recent30dIncidents: recent.slice(0, 10),
  };
}

export async function checkVendor({ vendorId, vendorName, category, baseUrl, include30dSlaHistory = true }) {
  const checkedAt = new Date().toISOString();
  const cleanBase = String(baseUrl || "").replace(/\/+$/, "");
  if (!isSafeHttpsStatusUrl(cleanBase)) {
    return {
      vendorId,
      vendorName,
      category,
      ok: false,
      error: "Refused non-HTTPS or private/loopback status URL.",
      checkedAt,
    };
  }

  const summaryRes = await fetchJson(`${cleanBase}/api/v2/summary.json`);
  if (!summaryRes.ok) {
    return {
      vendorId,
      vendorName,
      category,
      ok: false,
      indicator: "unreachable",
      statusDescription: `Status endpoint unreachable (${summaryRes.error})`,
      fallbackRecommended: true,
      severityScore: 90,
      statusPageUrl: cleanBase,
      error: summaryRes.error,
      checkedAt,
    };
  }

  const s = summaryRes.data || {};
  const indicator = String(s.status?.indicator || "none").toLowerCase();
  const statusDescription = String(s.status?.description || "Unknown");
  const components = Array.isArray(s.components) ? s.components : [];
  const degradedComponents = components
    .filter((c) => c && c.status && c.status !== "operational")
    .map((c) => ({ name: c.name, status: c.status, updatedAt: c.updated_at || null }));

  const activeIncidents = (Array.isArray(s.incidents) ? s.incidents : []).map((inc) => ({
    id: inc.id,
    name: inc.name,
    status: inc.status,
    impact: inc.impact,
    startedAt: inc.started_at || inc.created_at || null,
    updatedAt: inc.updated_at || null,
    shortlink: inc.shortlink || null,
  }));

  const scheduledMaintenances = (Array.isArray(s.scheduled_maintenances) ? s.scheduled_maintenances : []).map((m) => ({
    id: m.id,
    name: m.name,
    status: m.status,
    scheduledFor: m.scheduled_for || null,
    scheduledUntil: m.scheduled_until || null,
  }));

  let sla = {
    recent30dIncidentCount: null,
    estimated30dDowntimeMinutes: null,
    estimated30dUptimePct: null,
    recent30dIncidents: [],
  };
  if (include30dSlaHistory) {
    const incRes = await fetchJson(`${cleanBase}/api/v2/incidents.json`);
    if (incRes.ok && incRes.data) {
      sla = estimate30dSla(incRes.data.incidents);
    }
  }

  const baseSeverity = SEVERITY_MAP[indicator] ?? 30;
  const severityScore = Math.min(100, baseSeverity + (activeIncidents.length > 0 ? 10 : 0) + Math.min(15, degradedComponents.length * 3));
  const fallbackRecommended = indicator === "major" || indicator === "critical" || degradedComponents.some((c) => c.status === "major_outage" || c.status === "partial_outage");

  return {
    vendorId,
    vendorName: vendorName || s.page?.name || vendorId,
    category: category || "Custom",
    ok: true,
    indicator,
    statusDescription,
    fallbackRecommended,
    severityScore,
    activeIncidentCount: activeIncidents.length,
    degradedComponentCount: degradedComponents.length,
    scheduledMaintenanceCount: scheduledMaintenances.length,
    degradedComponents: degradedComponents.slice(0, 20),
    activeIncidents,
    scheduledMaintenances: scheduledMaintenances.slice(0, 5),
    recent30dIncidentCount: sla.recent30dIncidentCount,
    estimated30dDowntimeMinutes: sla.estimated30dDowntimeMinutes,
    estimated30dUptimePct: sla.estimated30dUptimePct,
    recent30dIncidents: sla.recent30dIncidents,
    statusPageUrl: s.page?.url || cleanBase,
    pageUpdatedAt: s.page?.updated_at || null,
    checkedAt,
  };
}

export async function runPulseScan(input, chargeFn = null) {
  const include30dSlaHistory = input?.include30dSlaHistory !== false;
  const onlyDegraded = Boolean(input?.onlyDegraded);
  const targets = [];
  const seen = new Set();

  const ids = input?.checkAllBuiltIn
    ? Object.keys(BUILTIN_VENDORS)
    : Array.isArray(input?.vendors) && input.vendors.length
      ? input.vendors
      : DEFAULT_VENDOR_IDS;

  for (const rawId of ids) {
    const id = String(rawId || "").trim().toLowerCase();
    if (!BUILTIN_VENDORS[id] || seen.has(id)) continue;
    seen.add(id);
    targets.push({ vendorId: id, ...BUILTIN_VENDORS[id] });
  }

  for (const rawUrl of Array.isArray(input?.customStatusUrls) ? input.customStatusUrls.slice(0, 25) : []) {
    const clean = String(rawUrl || "").trim().replace(/\/+$/, "");
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    let host = "custom";
    try { host = new URL(clean).hostname; } catch {}
    targets.push({ vendorId: host, vendorName: host, category: "Custom", baseUrl: clean });
  }

  if (!targets.length) {
    throw new Error("No valid built-in vendor IDs or customStatusUrls provided.");
  }

  // Bounded concurrency of 6 parallel requests
  const results = [];
  const concurrency = 6;
  for (let i = 0; i < targets.length; i += concurrency) {
    const slice = targets.slice(i, i + concurrency);
    const batch = await Promise.all(slice.map((t) => checkVendor({ ...t, include30dSlaHistory })));
    for (const row of batch) {
      if (row.ok && typeof chargeFn === "function") {
        await chargeFn("vendor-checked", 1);
      }
      if (!onlyDegraded || !row.ok || row.indicator !== "none" || row.activeIncidentCount > 0 || row.degradedComponentCount > 0) {
        results.push(row);
      }
    }
  }

  const summary = {
    checkedCount: targets.length,
    returnedCount: results.length,
    degradedVendors: results.filter((r) => !r.ok || r.indicator !== "none").map((r) => r.vendorId),
    fallbackRecommendedVendors: results.filter((r) => r.fallbackRecommended).map((r) => r.vendorId),
    checkedAt: new Date().toISOString(),
  };

  return { summary, results };
}
