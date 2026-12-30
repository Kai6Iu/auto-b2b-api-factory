# AI & Cloud Vendor Live Status, Incident & SLA Health Monitor (MCP)

Monitor **real-time operational health, active incidents, degraded components, AI fallback routing recommendations, and 30-day SLA uptime estimates** across **21 critical AI, Cloud, DevOps & SaaS providers** — plus any custom Atlassian Statuspage URL — in a single structured JSON call.

## Why AI Agent Builders, DevOps & SaaS Teams Use VendorStatusPulse

When OpenAI, Anthropic, Cloudflare, GitHub, Vercel, Supabase, or Twilio degrades, automated workflows break silently unless they detect upstream outages in real time. Instead of maintaining 21 separate RSS parsers or fragile HTML scrapers, VendorStatusPulse queries each vendor's **official public Statuspage v2 JSON API** in parallel and normalizes every response into one strict schema:

- **`fallbackRecommended` (`true` / `false`)**: Deterministic routing signal telling AI orchestrators and webhooks when to fail over to a backup LLM provider or region.
- **`severityScore` (`0–100`)**: Comparable incident severity index across vendors (`none`, `maintenance`, `minor`, `major`, `critical`, plus degraded component count).
- **30-Day SLA Uptime & Downtime Estimator**: Parses official `/api/v2/incidents.json` history over the trailing 30 days to compute `recent30dIncidentCount`, `estimated30dDowntimeMinutes`, and `estimated30dUptimePct`.
- **Alert-Only Mode (`onlyDegraded: true`)**: Schedule on Apify every 5–15 minutes and emit rows only when an outage or degradation is active — ideal for Slack, Discord, PagerDuty, n8n, or Make webhooks.

## 21 Built-In Verified Providers (Plus Custom HTTPS Statuspages)

- **AI Platforms**: `openai`, `anthropic`
- **Cloud & Edge**: `cloudflare`, `vercel`, `render`, `digitalocean`
- **Databases & Commerce**: `supabase`, `shopify`
- **DevTools & Observability**: `github`, `npm`, `bitbucket`, `sentry`
- **Comms & Productivity**: `twilio`, `discord`, `zoom`, `linear`, `notion`, `figma`, `jira`, `dropbox`, `reddit`
- **Custom Statuspages**: Pass any HTTPS Statuspage v2 base URL in `customStatusUrls` (private/loopback SSRF addresses are automatically rejected).

## Fast, Zero-Proxy, Pay-Per-Event Pricing

- **Pricing**: Only **\$0.002 per vendor checked** (`vendor-checked` event — \$2.00 per 1,000 live checks). Unreachable or rejected URLs are never billed.
- **Zero Proxies & Sub-2-Second Runs**: Direct official JSON API calls with bounded concurrency — zero browser overhead, zero selector breakage.
- **MCP Native**: Exposes clean structured JSON output ready for Claude, Cursor, LangGraph, CrewAI, and Apify MCP clients.

## Example Input

```json
{
  "vendors": ["openai", "anthropic", "github", "cloudflare", "vercel", "supabase", "twilio"],
  "include30dSlaHistory": true,
  "onlyDegraded": false
}
```

## Example Output Row

```json
{
  "vendorId": "cloudflare",
  "vendorName": "Cloudflare",
  "category": "Cloud/Edge",
  "ok": true,
  "indicator": "minor",
  "statusDescription": "Minor Service Outage",
  "fallbackRecommended": false,
  "severityScore": 58,
  "activeIncidentCount": 1,
  "degradedComponentCount": 1,
  "recent30dIncidentCount": 10,
  "estimated30dDowntimeMinutes": 142.5,
  "estimated30dUptimePct": 99.6701,
  "statusPageUrl": "https://www.cloudflarestatus.com"
}
```
