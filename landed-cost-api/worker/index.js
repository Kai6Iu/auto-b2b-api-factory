// Cloudflare Worker REST API + Streamable HTTP JSON-RPC 2.0 MCP Server + RapidAPI Proxy Gate
// Zero-cost edge runtime (100,000 free requests/day). Structured JSON logging enabled.

import { DESTINATIONS, HS_CATALOG, ORIGINS, calculateShipment, fetchLiveFxRates } from "../src/engine.js";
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
  const provided = request.headers.get("X-RapidAPI-Proxy-Secret");
  return provided === env.RAPIDAPI_PROXY_SECRET;
}

const MCP_TOOLS = [
  {
    name: "list_tariff_corridors",
    description: "List supported manufacturing origins, destination markets, de minimis rules, and 12 verified HS-6 product categories.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "calculate_landed_cost",
    description: "Calculate 2026-2027 cross-border customs duty, Section 301 surcharge, import VAT/GST, de minimis eligibility, DDP/DDU net margin, break-even price, and SHA-256 digest with live ECB FX.",
    inputSchema: {
      type: "object",
      required: ["hsCode", "origin", "destination", "quantity", "fobUnitUsd", "retailUnitUsd"],
      properties: {
        skuId: { type: "string" },
        hsCode: { type: "string" },
        origin: { type: "string" },
        destination: { type: "string" },
        quantity: { type: "integer", minimum: 1 },
        fobUnitUsd: { type: "number" },
        freightUsd: { type: "number" },
        insuranceUsd: { type: "number" },
        retailUnitUsd: { type: "number" },
        paymentFeePct: { type: "number" },
        incoterm: { type: "string", enum: ["DDP", "DDU"] },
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
        serverInfo: { name: "landed-cost-tariff-mcp", version: "1.0.0" },
      },
    });
  }
  if (method === "tools/list") {
    return json({ jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } });
  }
  if (method === "tools/call") {
    const toolName = body?.params?.name;
    const args = body?.params?.arguments || {};
    if (toolName === "list_tariff_corridors") {
      return json({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify({ origins: ORIGINS, destinations: DESTINATIONS, hsCatalog: HS_CATALOG }) }],
        },
      });
    }
    if (toolName === "calculate_landed_cost") {
      const fxCtx = await fetchLiveFxRates();
      const out = await calculateShipment(args, fxCtx, Number(args.minMarginFloorPct ?? 20));
      return json({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(out) }],
          isError: !out.ok,
        },
      });
    }
    return json({ jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${toolName}` } }, 404);
  }
  return json({ jsonrpc: "2.0", id, error: { code: -32601, message: `Unsupported method: ${method}` } }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    console.log(JSON.stringify({ service: "landed-cost-api", method: request.method, path: url.pathname }));

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    if (url.pathname === "/" || url.pathname === "/health") {
      return json({
        service: "Global Landed Cost & HS Tariff API",
        version: "1.0.0",
        status: "ok",
        endpoints: ["GET /v1/corridors", "POST /v1/calculate", "POST /mcp", "GET /openapi.json"],
      });
    }
    if (url.pathname === "/openapi.json") {
      return json(openapiSpec);
    }
    if (url.pathname === "/v1/corridors" && request.method === "GET") {
      return json({ origins: ORIGINS, destinations: DESTINATIONS, hsCatalog: HS_CATALOG });
    }

    if (!checkRapidApiSecret(request, env)) {
      return json({ ok: false, error: "Unauthorized: valid X-RapidAPI-Proxy-Secret required." }, 403);
    }

    if (url.pathname === "/v1/calculate" && request.method === "POST") {
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ ok: false, error: "Invalid JSON body." }, 400);
      }
      const list = Array.isArray(body?.shipments) ? body.shipments.slice(0, 200) : [body];
      const fxCtx = body?.useLiveFx === false ? { live: false } : await fetchLiveFxRates();
      const floor = Number(body?.minMarginFloorPct ?? 20);
      const results = [];
      for (const item of list) {
        results.push(await calculateShipment(item, fxCtx, floor));
      }
      return json({ ok: true, fxDate: fxCtx.fxDate, fxLive: fxCtx.live, count: results.length, results });
    }

    if (url.pathname === "/mcp" && request.method === "POST") {
      return handleMcp(request);
    }

    return json({ ok: false, error: "Not found" }, 404);
  },
};
