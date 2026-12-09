# NEF Travel — neftravel.com

Global AI-native travel super-app and marketplace (a primeSIM company). 11 verticals: flights, stays, transfers, eSIM, car rental, attractions, insurance, tours, lounge, fast track, bus.

## Layout

```
apps/web      Next.js 16 web marketplace + AI Concierge + Ops Console + agent runner (Vercel: neftravel-web)
apps/mobile   Expo (SDK 58) superapp skeleton, same backend
supabase/     agent roster generator (schema lives in Supabase project neftravel-marketplace migrations 001–008)
```

## Separation from primeSIM (hard rule)

| | NEF Travel | primeSIM |
|---|---|---|
| Vercel project | `neftravel-web` | `primesim-os`, `primesim-admin` (never touched) |
| Supabase | `neftravel-marketplace` (`nexecrvgtklnmthrswhx`) | `primesim-connectivity-os` (read-only, public views only) |
| Domain | neftravel.com (DNS at hosting.com.tr) | theprimesim.com |

NEF reads primeSIM's public `catalogue` and `destinations_public` views with the publishable key (same data any visitor sees). Purchases happen on theprimesim.com with `utm_source=neftravel`. No writes, keys or settings are shared.

## Web app (apps/web)

Routes: `/` home · `/d/[slug]` destination (all verticals + live primeSIM eSIM) · `/v/[vertical]` · `/plan` AI Concierge · `/trip/[code]` shared plan · `/agents` AI team · `/partners` · `/ops` operations console (Basic auth).

API: `/api/chat` (Concierge, AI SDK 7 + Vercel AI Gateway, tools: search_listings, get_esim_plans, save_trip) · `/api/agents/cron` (daily 04:30 UTC, `CRON_SECRET`) · `/api/agents/run` (manual, Basic auth) · `/api/ops/task` · `/api/waitlist` · `/api/out` (partner redirect) · `/api/lang`.

Environment variables (set in Vercel project `neftravel-web`):

| Key | Purpose |
|---|---|
| `NEF_SVC_TOKEN` | Service token for `svc_*` RPCs (sha256 stored in `private.app_secrets`) |
| `CRON_SECRET` | Vercel cron auth |
| `OPS_USER`, `OPS_PASSWORD` | Ops console Basic auth |
| `NEXT_PUBLIC_SITE_URL` | `https://neftravel.com` |
| optional `CONCIERGE_MODEL` | default `anthropic/claude-sonnet-5.5` |

AI Gateway auth uses Vercel OIDC automatically on deployments. Local dev: `vercel env pull` then `npm run dev`.

## Agents

23 agents (`public.agents`): 12 functional (NEF Prime, Atlas, Yield, Bridge, Orbit, Lingo, Pulse, Concierge, Guardian, Shield, Sentinel, Lens) + 11 vertical agents. Each run reads live context (`svc_agent_context`), returns a structured report (summary, insights, actions, metrics) and writes actions to `agent_tasks` (money/pricing/publishing/third-party actions → `needs_approval`). The eSIM agent first mirrors the 6 cheapest primeSIM local plans per destination into `listings`. Schedule: `lib/agents/runner.ts → agentsForToday()`; NEF Prime runs last and writes the executive brief.

## Mobile (apps/mobile)

`npm install` then `npx expo start`. Tabs: Keşfet, AI Planla (streams `/api/chat` via `expo/fetch`), Seyahatlerim, Hesap. `EXPO_PUBLIC_API_BASE` overrides the backend URL. Store builds: `npx eas-cli@latest build` (needs Apple/Google developer accounts).

## DNS (hosting.com.tr)

| Type | Host | Value |
|---|---|---|
| A | @ | 216.198.79.1 |
| CNAME | www | 9a126d9859495b9c.vercel-dns-017.com. |

Remove any other A/AAAA record on `@` and any old `www` record first.
