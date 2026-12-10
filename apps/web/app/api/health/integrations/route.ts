import { checkIntegrations } from "@/lib/integrations";
import { duffelHealth } from "@/lib/duffel";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

// Integration health check. Protected by HEALTH_KEY (header x-nef-health). Returns status only, never secrets.
// ?brands=1 adds a Travelpayouts brand access scan; ?order=1 adds a Duffel TEST-mode sample order.
export async function GET(req: Request) {
  const key = process.env.HEALTH_KEY;
  if (!key || req.headers.get("x-nef-health") !== key) return new Response("unauthorized", { status: 401 });
  const q = new URL(req.url).searchParams;
  const result = await checkIntegrations({ brands: q.get("brands") === "1" });
  const order = q.get("order") === "1" ? await duffelHealth({ order: true }).catch((e) => ({ ok: false, error: String(e) })) : undefined;
  return Response.json({ at: new Date().toISOString(), ...result, ...(order ? { duffel_with_test_order: order } : {}) });
}
