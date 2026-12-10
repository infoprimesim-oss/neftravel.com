import { duffelHealth } from "@/lib/duffel";
import { brandAccess, CANDIDATE_BRANDS, travelpayoutsHealth } from "@/lib/travelpayouts";
import { svc } from "@/lib/supabase";

/** Runs live checks of every third-party connection and stores the results where all agents read them. No secrets are stored. */
export async function checkIntegrations({ brands = false } = {}) {
  const [duffel, tp] = await Promise.all([
    duffelHealth().catch((e) => ({ ok: false, error: String(e) })),
    travelpayoutsHealth().catch((e) => ({ ok: false, error: String(e) })),
  ]);
  const scan = brands ? await brandAccess(CANDIDATE_BRANDS).catch(() => undefined) : undefined;
  const tpStatus = scan ? { ...tp, brand_scan: scan } : tp;
  await Promise.all([
    svc("svc_integration_report", { p_key: "duffel", p_ok: Boolean((duffel as any).ok ?? false), p_status: duffel }),
    svc("svc_integration_report", { p_key: "travelpayouts", p_ok: Boolean((tp as any).ok ?? false), p_status: tpStatus }),
  ]).catch(() => {});
  return { duffel, travelpayouts: tpStatus };
}
