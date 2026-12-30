// Cloudflare Worker REST API + Streamable HTTP JSON-RPC 2.0 MCP Server + RapidAPI Proxy Gate
// Zero-cost edge runtime (100,000 free requests/day). Structured JSON logging enabled.

import { BUILTIN_VENDORS, DEFAULT_VENDOR_IDS, runPulseScan } from "../src/pulse.js";
import openapiSpec from "../openapi.json" with { type: "json" };

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-RapidAPI-Proxy-Secret, Mcp-Session-Id",
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
  });
}

function checkRapidApiSecret(request, env) {
  if (!env?.RAPIDAPI_PROXY_SECRET) return true;
  return request.headers.get("X-RapidAPI-Proxy-Secret") === env.RAPIDAPI_PROXY_SECRET;
}

const MCP_TOOLS = [
  {
    name: "list_monitored_vendors",
    description: "List all 21 built-in verified AI, Cloud, DevOps, and SaaS vendors monitored by VendorStatusPulse.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "check_vendor_status",
    description: "Fetch live operational status, active incidents, degraded components, AI fallback routing flags, and 30-day SLA uptime estimates across selected AI/Cloud vendors or custom HTTPS Statuspage URLs.",
    inputSchema: {
      type: "object",
      properties: {
        vendors: { type: "array", items: { type: "string" } },
        checkAllBuiltIn: { type: "boolean" },
        customStatusUrls: { type: "array", items: { type: "string" } },
        include30dSlaHistory: { type: "boolean" },
        onlyDegraded: { type: "boolean" },
      },
    },
  },
];

async function handleMcp(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400);
  }
  const id = body?.id ?? null;
  const method = body?.method;
  if (method === "initialize") {
    return json({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2025-06-18",
        capabilities: { tools: {} },
        serverInfo: { name: "vendor-status-pulse-mcp", version: "1.0.0" },
      },
    });
  }
  if (method === "tools/list") {
    return json({ jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } });
  }
  if (method === "tools/call") {
    const toolName = body?.params?.name;
    const args = body?.params?.arguments || {};
    if (toolName === "list_monitored_vendors") {
      return json({
        jsonrpc: "2.0",
        id,
        result: { content: [{ type: "text", text: JSON.stringify({ defaultVendors: DEFAULT_VENDOR_IDS, vendors: BUILTIN_VENDORS }) }] },
      });
    }
    if (toolName === "check_vendor_status") {
      const out = await runPulseScan(args);
      return json({
        jsonrpc: "2.0",
        id,
        result: { content: [{ type: "text", text: JSON.stringify(out) }] },
      });
    }
    return json({ jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${toolName}` } }, 404);
  }
  return json({ jsonrpc: "2.0", id, error: { code: -32601, message: `Unsupported method: ${method}` } }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    console.log(JSON.stringify({ service: "vendor-status-pulse", method: request.method, path: url.pathname }));

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    if (url.pathname === "/" || url.pathname === "/health") {
      return json({
        service: "AI & Cloud Vendor Live Status Pulse API",
        version: "1.0.0",
        status: "ok",
        builtInVendors: Object.keys(BUILTIN_VENDORS).length,
        endpoints: ["GET /v1/vendors", "GET /v1/status", "POST /v1/status", "POST /mcp", "GET /openapi.json"],
      });
    }
    if (url.pathname === "/openapi.json") {
      return json(openapiSpec);
    }
    if (url.pathname === "/v1/vendors" && request.method === "GET") {
      return json({ defaultVendors: DEFAULT_VENDOR_IDS, vendors: BUILTIN_VENDORS });
    }

    if (!checkRapidApiSecret(request, env)) {
      return json({ ok: false, error: "Unauthorized: valid X-RapidAPI-Proxy-Secret required." }, 403);
    }

    if (url.pathname === "/v1/status" && request.method === "GET") {
      const rawVendors = url.searchParams.get("vendors");
      const vendors = rawVendors ? rawVendors.split(",").map((s) => s.trim()).filter(Boolean) : DEFAULT_VENDOR_IDS;
      const include30dSlaHistory = url.searchParams.get("sla") !== "false";
      const onlyDegraded = url.searchParams.get("onlyDegraded") === "true";
      const out = await runPulseScan({ vendors, include30dSlaHistory, onlyDegraded });
      return json({ ok: true, ...out });
    }

    if (url.pathname === "/v1/status" && request.method === "POST") {
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ ok: false, error: "Invalid JSON body." }, 400);
      }
      try {
        const out = await runPulseScan(body);
        return json({ ok: true, ...out });
      } catch (err) {
        return json({ ok: false, error: String(err?.message || err) }, 400);
      }
    }

    if (url.pathname === "/mcp" && request.method === "POST") {
      return handleMcp(request);
    }

    return json({ ok: false, error: "Not found" }, 404);
  },
};
