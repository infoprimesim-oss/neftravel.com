# NEF Travel — rules for anyone (human or AI) working in this repo

Main reference: `docs/STRATEGY.md` (founder-approved strategy charter). Every change should move a roadmap target.

## Hard boundaries
- **primeSIM is a separate system.** Never write to the primeSIM Supabase project (`lqcoqzqagdejxwnywaxq`), its Vercel projects (`primesim-os`, `primesim-admin`) or theprimesim.com. NEF only reads primeSIM's public `catalogue` and `destinations_public` views with the publishable key.
- **No scraping.** Third-party travel supply comes only from official affiliate / deep-link / widget programs or APIs (`affiliate_programs`, `suppliers`).
- **Honest UI.** Sample listings say "Örnek ilan · rezervasyon yapılamaz" and their vertical pages are noindex; partner redirects say "Partner sitesinde tamamlanır" with `rel="sponsored"`.
- **Human approval** for money, prices, publishing, applications and any third-party contact. Agents never send anything; they produce ready-to-send drafts.
- **Privacy.** No personal data in analytics (session beacon and outbound clicks store no IP, cookie or ID).

## Stack
- `apps/web` — Next.js 16 on Vercel project `neftravel-web` (root dir `apps/web`). Push to `main` deploys production.
- `apps/mobile` — Expo SDK 58 superapp, same backend.
- Supabase project `neftravel-marketplace` (`nexecrvgtklnmthrswhx`). Writes go through token-gated `svc_*` RPCs; the token is `NEF_SVC_TOKEN` (Vercel env).
- AI: AI SDK 7 via Vercel AI Gateway (OIDC). Concierge `anthropic/claude-sonnet-5.5`; agents per `agents.model`.

## Automation
- `/api/agents/cron` 04:30 UTC: KPI snapshot → daily agent set → 6 queued/approved tasks → NEF Prime brief (Mondays also creates the weekly founders' report task).
- `/api/agents/work` 13:30 UTC: 8 more tasks + KPI snapshot.
- `/ops` (Basic auth): roadmap progress, KPIs, approval board, work queue, deliverables, partner programs, agents, supplier pipeline.
- Single source of truth for numbers: `private.kpi_now()`.

## Before you push
`cd apps/web && npx tsc --noEmit` (and `cd apps/mobile && npx tsc --noEmit` for mobile).
