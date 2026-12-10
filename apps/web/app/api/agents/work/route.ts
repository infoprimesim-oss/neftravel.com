import { checkIntegrations } from "@/lib/integrations";
import { executeQueued } from "@/lib/agents/runner";
import { svc } from "@/lib/supabase";

export const maxDuration = 300;

// Second daily cron (afternoon): execute queued / founder-approved work and refresh KPIs.
export async function GET(req: Request) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return new Response("unauthorized", { status: 401 });
  await checkIntegrations({ brands: true }).catch(() => {});
  const tasks = await executeQueued(8).catch((e) => [{ ok: false, error: String(e) }]);
  const kpis = await svc("svc_snapshot_kpis").catch((e) => ({ error: String(e) }));
  return Response.json({ tasks, kpis });
}
