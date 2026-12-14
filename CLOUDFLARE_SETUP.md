# DramaKita Cloudflare integration

This branch contains the initial API Worker and D1 integration. The existing `index.html` interface has not been modified.

## Deployed Worker
- Worker: `dramakita-api`
- Public base URL: `https://dramakita-api.visitmybio.workers.dev`
- Health route: `GET /api/health`
- Proxy routes are restricted to the existing `/pinedrama/*` and `/dramabox/*` API namespaces.
- Upstream API base: `https://api.sansekai.my.id/api`
- Optional upstream key: store as a Worker secret named `UPSTREAM_API_KEY`; never place a key in frontend code.

## D1 database
- Database: `dramakita-db`
- Database ID: `9a0ec4d0-5e34-4896-ac03-3b2a41ff3c5e`
- Region hint: APAC
- Binding: `DB`
- Tables created: `dramas` and `episodes`, with indexes.

The SQL used to create the tables is preserved in `database/schema.sql`.

## Production configuration still required
1. Replace `ALLOWED_ORIGIN = "*"` with the exact origin where the DramaKita frontend is hosted.
2. If the upstream API requires authentication, add the secret `UPSTREAM_API_KEY` in the Worker settings.
3. Test the health endpoint and the actual catalog, search, detail, and episode routes from the frontend origin.
4. Only after those checks, connect the existing frontend API base URL to this Worker.

## Safety and scope
- Existing app layout and `index.html` remain untouched.
- The Worker is an initial proxy and D1 resource binding, not a completed catalog persistence or admin authentication system.
- Admin authorization, shared catalog read/write endpoints, Apify ingestion, and production caching remain subsequent tasks.
- CORS currently uses a wildcard for initial testing; do not treat this as the final production policy.
