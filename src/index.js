const ALLOWED_PREFIXES = [
  "/pinedrama/",
  "/dramabox/",
];

function corsHeaders(origin, allowedOrigin) {
  const allow = allowedOrigin === "*" ? "*" : (origin === allowedOrigin ? origin : "null");
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Api-Key",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

function json(data, status, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    const cors = corsHeaders(origin, env.ALLOWED_ORIGIN || "*");

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    if (url.pathname === "/api/health") {
      return json({
        ok: true,
        service: "DramaKita API",
        status: "ready",
        upstreamConfigured: Boolean(env.UPSTREAM_API_BASE),
        databaseBound: Boolean(env.DB),
      }, 200, cors);
    }

    if (!url.pathname.startsWith("/api/")) {
      return json({ error: "Not found" }, 404, cors);
    }

    if (!["GET", "POST"].includes(request.method)) {
      return json({ error: "Method not allowed" }, 405, cors);
    }

    const upstreamPath = url.pathname.slice("/api".length);
    if (!ALLOWED_PREFIXES.some((prefix) => upstreamPath.startsWith(prefix))) {
      return json({ error: "API route is not allowed" }, 403, cors);
    }

    const base = (env.UPSTREAM_API_BASE || "").replace(/\\/+$/, "");
    if (!base) return json({ error: "UPSTREAM_API_BASE is not configured" }, 500, cors);

    const target = new URL(base + upstreamPath);
    target.search = url.search;

    const headers = new Headers();
    const contentType = request.headers.get("Content-Type");
    if (contentType) headers.set("Content-Type", contentType);
    if (env.UPSTREAM_API_KEY) {
      headers.set("Authorization", `Bearer ${env.UPSTREAM_API_KEY}`);
      headers.set("x-api-key", env.UPSTREAM_API_KEY);
    }

    try {
      const upstream = await fetch(target.toString(), {
        method: request.method,
        headers,
        body: request.method === "GET" ? undefined : await request.arrayBuffer(),
        redirect: "follow",
      });
      const responseHeaders = new Headers(cors);
      responseHeaders.set(
        "Content-Type",
        upstream.headers.get("Content-Type") || "application/json; charset=utf-8"
      );
      responseHeaders.set("Cache-Control", "no-store");
      return new Response(upstream.body, {
        status: upstream.status,
        headers: responseHeaders,
      });
    } catch {
      return json({ error: "Upstream API request failed" }, 502, cors);
    }
  },
};
