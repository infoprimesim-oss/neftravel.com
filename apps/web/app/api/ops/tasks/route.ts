import { svc } from "@/lib/supabase";

// Founders' bulk decision (Basic auth via proxy).
export async function POST(req: Request) {
  const { ids, decision } = (await req.json().catch(() => ({}))) as { ids?: string[]; decision?: string };
  if (!Array.isArray(ids) || !ids.length || !decision) return Response.json({ error: "ids and decision required" }, { status: 400 });
  const clean = ids.filter((i) => /^[0-9a-f-]{36}$/i.test(i)).slice(0, 200);
  try {
    const n = await svc<number>("svc_tasks_decide", { p_ids: clean, p_decision: decision });
    return Response.json({ ok: true, updated: n });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 400 });
  }
}
