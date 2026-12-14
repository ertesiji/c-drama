# DramaKita Cloudflare integration

This branch adds an API Worker scaffold without modifying the existing `index.html` UI.

## Worker
- Worker name: `dramakita-api`
- Health check: `GET /api/health`
- Proxy routes are restricted to the existing `/pinedrama/*` and `/dramabox/*` API namespaces.
- Upstream API base is configured in `wrangler.toml`.
- If the upstream requires a key, store it as a Worker secret named `UPSTREAM_API_KEY`; do not put API keys in frontend code.

## Deploy
1. Create a Worker in Cloudflare named `dramakita-api`.
2. Connect this GitHub repository and select branch `integration/cloudflare-backend`, or deploy with Wrangler from this branch.
3. Set `ALLOWED_ORIGIN` to the exact public site origin before production. The wildcard is for initial testing only.
4. If needed, add secret `UPSTREAM_API_KEY`.
5. Test `https://<worker-subdomain>/api/health`.

## D1 starter schema
Create a D1 database, then apply `database/schema.sql`. D1 is not bound to the Worker yet; database ID and binding will be added after the database is created.

## Safety and scope
- Existing app layout and `index.html` remain untouched.
- This is an initial proxy scaffold, not a finished authentication system.
- Admin authorization, shared catalog persistence, Apify ingestion, caching, and production CORS policy remain subsequent steps.
