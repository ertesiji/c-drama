export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Proteksi rute /admin.html dengan Basic Auth / Token bila ADMIN_SECRET diset di Cloudflare Worker
    if (url.pathname === "/admin.html" || url.pathname.startsWith("/admin/")) {
      const secret = env.ADMIN_SECRET;
      if (secret) {
        const authHeader = request.headers.get("Authorization") || "";
        const expected = "Basic " + btoa(`admin:${secret}`);
        if (authHeader !== expected) {
          return new Response("Unauthorized Admin Access", {
            status: 401,
            headers: {
              "WWW-Authenticate": 'Basic realm="DramaKita Admin Studio"',
              "X-Robots-Tag": "noindex, nofollow"
            }
          });
        }
      }
    }

    // Jika request diarahkan ke /api-proxy/*, sisipkan API key dari server secara aman
    if (url.pathname.startsWith("/api-proxy/")) {
      const upstreamBase = env.API_BASE_URL || "https://api.sansekai.my.id/api";
      const subPath = url.pathname.replace("/api-proxy", "");
      const targetUrl = new URL(`${upstreamBase}${subPath}${url.search}`);
      if (env.API_KEY && !targetUrl.searchParams.has("apikey")) {
        targetUrl.searchParams.set("apikey", env.API_KEY);
      }

      const headers = new Headers(request.headers);
      headers.delete("host");
      if (env.API_KEY) {
        headers.set("Authorization", env.API_KEY.startsWith("Bearer ") ? env.API_KEY : `Bearer ${env.API_KEY}`);
        headers.set("x-api-key", env.API_KEY);
      }

      const resp = await fetch(targetUrl.toString(), {
        method: request.method,
        headers,
        body: request.method !== "GET" && request.method !== "HEAD" ? request.body : undefined
      });
      const outHeaders = new Headers(resp.headers);
      outHeaders.set("Access-Control-Allow-Origin", "*");
      return new Response(resp.body, { status: resp.status, headers: outHeaders });
    }

    return env.ASSETS ? env.ASSETS.fetch(request) : fetch(request);
  }
};
