import { checkIntegrations } from "@/lib/integrations";
import { agentsForToday, executeQueued, runAgent } from "@/lib/agents/runner";
import { svc } from "@/lib/supabase";

export const maxDuration = 300;

export async function GET(req: Request) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return new Response("unauthorized", { status: 401 });
  await checkIntegrations({ brands: true }).catch(() => {});
  const kpis = await svc("svc_snapshot_kpis").catch((e) => ({ error: String(e) })); // daily KPI snapshot (single source)
  const slugs = agentsForToday();
  const results = await Promise.allSettled(slugs.map((s) => runAgent(s, "cron")));
  if (new Date().getUTCDay() === 1) await svc("svc_ensure_weekly_report").catch(() => {}); // Monday: founders' weekly report
  const tasks = await executeQueued(6).catch((e) => [{ ok: false, error: String(e) }]); // execute queued/approved work
  const brief = await runAgent("nef-prime", "cron"); // runs last, reads everyone's output
  return Response.json({ kpis, tasks, ran: slugs, results: results.map((r) => (r.status === "fulfilled" ? r.value : { ok: false, error: String(r.reason) })), brief });
}
