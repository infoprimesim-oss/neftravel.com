import { svc } from "@/lib/supabase";

// Ops console (Basic auth via proxy.ts): update an official partner program.
export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as { slug?: string; status?: string; affiliate_id?: string; link_template?: string };
  if (!b.slug || !b.status) return Response.json({ error: "slug and status required" }, { status: 400 });
  try {
    await svc("svc_program_update", {
      p_slug: b.slug, p_status: b.status, p_affiliate_id: b.affiliate_id ?? null, p_link_template: b.link_template ?? null,
    });
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 400 });
  }
}
