import { nef } from "@/lib/supabase";

export async function POST(req: Request) {
  const { email, locale, interest, source } = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (typeof email !== "string") return Response.json({ error: "email" }, { status: 400 });
  const { error } = await nef.rpc("join_waitlist", {
    p_email: email, p_locale: typeof locale === "string" ? locale : "tr",
    p_interest: Array.isArray(interest) ? interest.map(String) : [], p_source: typeof source === "string" ? source : "web",
  });
  if (error) return Response.json({ error: "invalid" }, { status: 400 });
  return Response.json({ ok: true });
}
