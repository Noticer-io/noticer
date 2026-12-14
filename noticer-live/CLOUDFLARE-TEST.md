# Cloudflare test copy (do not merge)

This branch checks whether noticer-live can run on Cloudflare Workers (free plan) instead of Vercel.
Nothing here is live. Vercel does not build this branch (see vercel.json).

## Result of the local test (Dec 13 2026)
- Build with @opennextjs/cloudflare: passes.
- Size: 2.0 MiB gzip. Free plan limit is 3 MiB.
- With Cache Components ON (as on main): every page hangs on the Cloudflare runtime. OpenNext does not support Cache Components yet (opennextjs-cloudflare PR 1318, still open).
- With Cache Components OFF (this branch): home, pricing, docs, terms, privacy, login, live, app, preview and receipt pages render.

## What this branch changes
- next.config.ts: cacheComponents and partialPrefetching set to false.
- lib/data.ts: the three "use cache" blocks removed, so those reads are not cached.
- Adds wrangler.jsonc, open-next.config.ts, public/_headers, deploy scripts.

## Still to check before any switch
- lib/watch/safe-fetch.ts pins connections with node:http and node:dns. Not tested on Workers.
- Real secrets (Supabase, Polar, HubSpot) are not set here, so signed-in pages, checkout and webhooks are untested.
- 10 ms CPU per request on the free plan, measured only on a real Cloudflare deploy.
- Vercel firewall rate limits do not move; the app's own rate limits stay.

## Run it
npm ci
npx opennextjs-cloudflare build
npx wrangler dev

## Cloudflare Workers Builds settings (Dec 14 2026)
- Worker name: noticer-live (matches wrangler.jsonc)
- Production branch: claude/cloudflare-test. Preview builds off.
- Root directory: /noticer-live
- Build command: npx opennextjs-cloudflare build
- Deploy command: npx wrangler deploy
- No secrets set, so database, checkout and sign-in pages show their "not connected" states.
