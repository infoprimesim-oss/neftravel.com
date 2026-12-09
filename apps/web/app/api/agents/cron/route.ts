import { agentsForToday, runAgent } from "@/lib/agents/runner";

export const maxDuration = 300;

export async function GET(req: Request) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return new Response("unauthorized", { status: 401 });
  const slugs = agentsForToday();
  const results = await Promise.allSettled(slugs.map((s) => runAgent(s, "cron")));
  const brief = await runAgent("nef-prime", "cron"); // runs last, reads everyone's output
  return Response.json({ ran: slugs, results: results.map((r) => (r.status === "fulfilled" ? r.value : { ok: false, error: String(r.reason) })), brief });
}
