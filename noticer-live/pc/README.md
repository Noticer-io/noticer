# Run noticer.io on John's Windows PC ($0)

Status: prepared Dec 17 2026. Nothing installed yet. Live noticer.io still runs on Vercel.
Tested here (CONTROLLED, no real keys): `next build` passes, `next start` serves /, /pricing, /docs, /login, /terms, /privacy, /live with 200.

## What goes on the PC (each needs John's yes first)
| What | Why | Size / where |
|---|---|---|
| Node.js 22 LTS (winget `OpenJS.NodeJS.LTS`) | runs the noticer.io app | Program Files |
| cloudflared (winget `Cloudflare.cloudflared`) | connects noticer.io to the PC with no open port, free | Program Files, runs as a Windows service |
| This folder's app, built once | the site itself | `%USERPROFILE%\Noticer\site` |
| `.env.local` with the keys now in Vercel | Supabase, Polar, HubSpot, email keys the app needs | `%USERPROFILE%\Noticer\site\noticer-live`, readable by John's user only |
| Scheduled task "Noticer Site" | starts the app at sign in, hidden, restarts it if it stops | Task Scheduler |
| Power setting: never sleep on power | the site is down while the PC sleeps | Windows power plan |

## Order
1. noticer.io's nameservers move to Cloudflare (same step as littlebusinessplanet.com; registrar not checked yet).
2. Make a tunnel in his Cloudflare account (Networks > Tunnels), route noticer.io and www to `http://localhost:3000`. It gives a token.
3. On the PC: `start-noticer.ps1 -Setup` installs packages, builds, and adds the scheduled task. Then `cloudflared service install <token>`.
4. Check noticer.io from outside. Then Vercel's noticer-live can be paused (his yes).

Supabase stays on its free hosted plan. Its scheduled call to /api/cron/run reaches the PC through the tunnel.
`NOTICER_ENV=production` in `.env.local` turns on the Polar catalog sync that used to key off Vercel.
