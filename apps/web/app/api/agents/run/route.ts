import { runAgent } from "@/lib/agents/runner";

export const maxDuration = 300;

export async function POST(req: Request) {
  const { slug, task } = (await req.json().catch(() => ({}))) as { slug?: string; task?: string };
  if (!slug || !/^[a-z0-9-]{2,40}$/.test(slug)) return Response.json({ error: "slug required" }, { status: 400 });
  const res = await runAgent(slug, "manual", task?.slice(0, 2000));
  return Response.json(res, { status: res.ok ? 200 : 500 });
}
