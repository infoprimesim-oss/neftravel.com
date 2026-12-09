import { svc } from "@/lib/supabase";

export async function POST(req: Request) {
  const { id, decision } = (await req.json().catch(() => ({}))) as { id?: string; decision?: string };
  if (!id || !decision) return Response.json({ error: "id and decision required" }, { status: 400 });
  await svc("svc_task_decide", { p_id: id, p_decision: decision });
  return Response.json({ ok: true });
}
