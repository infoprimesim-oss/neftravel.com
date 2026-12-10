import { duffelHealth } from "@/lib/duffel";
import { brandAccess, CANDIDATE_BRANDS, travelpayoutsHealth } from "@/lib/travelpayouts";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

// Integration health check. Protected by HEALTH_KEY (header x-nef-health). Returns status only, never secrets.
export async function GET(req: Request) {
  const key = process.env.HEALTH_KEY;
  if (!key || req.headers.get("x-nef-health") !== key) return new Response("unauthorized", { status: 401 });
  const order = new URL(req.url).searchParams.get("order") === "1";
  const duffel = await duffelHealth({ order }).catch((e) => ({ ok: false, error: String(e) }));
  const travelpayouts = await travelpayoutsHealth().catch((e) => ({ ok: false, error: String(e) }));
  const brands = new URL(req.url).searchParams.get("brands") === "1" ? await brandAccess(CANDIDATE_BRANDS).catch((e) => [{ brand: "error", ok: false, note: String(e) }]) : undefined;
  return Response.json({ at: new Date().toISOString(), duffel, travelpayouts, brands });
}
