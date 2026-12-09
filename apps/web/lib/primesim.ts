import { PRIMESIM_LINK_PARAMS, PRIMESIM_STORE } from "./env";
import { primesim } from "./supabase";

export type EsimPlan = {
  id: string; name: string; countries: string[]; data_mb: number | null; validity_days: number;
  retail_price_usd: number; plan_type: string; product_line: string | null; fair_use_gb: number | null;
  network_types: string[] | null; hotspot: boolean | null;
};

/** Read-only: primeSIM public storefront views (same data any visitor of theprimesim.com sees). */
export async function getPrimeDestinationSlug(iso2: string): Promise<string | null> {
  const { data } = await primesim.from("destinations_public").select("slug").eq("iso2", iso2.toUpperCase()).eq("plan_type", "local").limit(1);
  return data?.[0]?.slug ?? null;
}

export async function getEsimPlans(iso2: string, limit = 12): Promise<{ plans: EsimPlan[]; storeUrl: string }> {
  const code = iso2.toUpperCase();
  const [{ data, error }, slug] = await Promise.all([
    primesim
      .from("catalogue")
      .select("id,name,countries,data_mb,validity_days,retail_price_usd,plan_type,product_line,fair_use_gb,network_types,hotspot")
      .contains("countries", [code])
      .eq("plan_type", "local")
      .order("retail_price_usd")
      .limit(limit),
    getPrimeDestinationSlug(code),
  ]);
  if (error) throw new Error(`primeSIM catalogue: ${error.message}`);
  return { plans: (data ?? []) as EsimPlan[], storeUrl: esimStoreUrl(slug) };
}

export function esimStoreUrl(primeSlug: string | null) {
  const base = primeSlug ? `${PRIMESIM_STORE}/plans/${primeSlug}` : `${PRIMESIM_STORE}/plans`;
  return `${base}?${PRIMESIM_LINK_PARAMS}`;
}

export function planLabel(p: Pick<EsimPlan, "data_mb" | "validity_days" | "fair_use_gb">, locale: "tr" | "en" = "tr") {
  const data = p.data_mb == null ? (locale === "tr" ? "Sınırsız" : "Unlimited") : p.data_mb >= 1024 ? `${Math.round(p.data_mb / 1024)} GB` : `${p.data_mb} MB`;
  return `${data} · ${p.validity_days} ${locale === "tr" ? "gün" : "days"}`;
}
