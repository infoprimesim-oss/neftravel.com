import { executeQueued } from "@/lib/agents/runner";

export const maxDuration = 300;

// Ops (Basic auth via proxy): execute a specific task now, or the next N queued/approved tasks.
export async function POST(req: Request) {
  const { id, limit } = (await req.json().catch(() => ({}))) as { id?: string; limit?: number };
  if (id && !/^[0-9a-f-]{36}$/i.test(id)) return Response.json({ error: "bad id" }, { status: 400 });
  const results = await executeQueued(id ? 1 : Math.min(Math.max(limit ?? 3, 1), 6), id);
  return Response.json({ results });
}
