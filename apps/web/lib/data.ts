import { cache } from "react";
import { nef } from "./supabase";

export type Vertical = {
  slug: string; sort_order: number; names: Record<string, string>; taglines: Record<string, string>;
  icon: string; status: "live" | "partner" | "demo" | "planned"; live_partner: string | null;
};
export type Destination = {
  slug: string; iso2: string | null; city: string; country: string; region: string; hero_image: string | null;
  summary: Record<string, string>; best_months: number[]; avg_daily_budget_usd: number | null; is_featured: boolean; sort_order: number;
};
export type Listing = {
  id: string; vertical: string; destination_slug: string | null; title: string; subtitle: string | null; provider: string;
  price_usd: number | null; price_unit: string | null; rating: number | null; review_count: number | null; image: string | null;
  deeplink: string | null; attributes: Record<string, unknown>; is_demo: boolean; source: string;
};
export type PublicAgent = {
  slug: string; name: string; division: string; vertical: string | null; role: string; mission: string;
  kpis: string[]; autonomy: string; schedule: string | null; status: string; sort_order: number;
};

export const getVerticals = cache(async (): Promise<Vertical[]> => {
  const { data, error } = await nef.from("verticals").select("*").order("sort_order");
  if (error) throw error;
  return data as Vertical[];
});

export const getDestinations = cache(async (): Promise<Destination[]> => {
  const { data, error } = await nef.from("destinations").select("*").order("sort_order");
  if (error) throw error;
  return data as Destination[];
});

export const getDestination = cache(async (slug: string) => (await getDestinations()).find((d) => d.slug === slug) ?? null);

export async function getListings(opts: { vertical?: string; destination?: string; limit?: number }): Promise<Listing[]> {
  let q = nef.from("listings").select("*").eq("is_active", true);
  if (opts.vertical) q = q.eq("vertical", opts.vertical);
  if (opts.destination) q = q.eq("destination_slug", opts.destination);
  const { data, error } = await q.order("is_demo").order("price_usd", { ascending: true, nullsFirst: false }).limit(opts.limit ?? 60);
  if (error) throw error;
  return data as Listing[];
}

export const getPublicAgents = cache(async (): Promise<PublicAgent[]> => {
  const { data, error } = await nef.from("agents_public").select("*").order("sort_order");
  if (error) throw error;
  return data as PublicAgent[];
});

export function money(v: number | null | undefined, cur = "USD") {
  if (v == null) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: cur, maximumFractionDigits: v < 20 ? 2 : 0 }).format(v);
}

export type LiveProgram = { slug: string; name: string; verticals: string[] };

/** Partner programs that are live (status = live). Affiliate IDs and templates stay server-side. */
export const getLivePrograms = cache(async (): Promise<LiveProgram[]> => {
  const { data } = await nef.from("affiliate_programs").select("slug,name,verticals").eq("status", "live").order("priority");
  return (data ?? []) as LiveProgram[];
});

export type ListingMode = "live" | "partner" | "demo";
/** live = bookable via NEF/primeSIM; partner = official affiliate redirect; demo = sample, not bookable. */
export function listingMode(l: Pick<Listing, "is_demo" | "deeplink" | "attributes">): ListingMode {
  if (l.is_demo || !l.deeplink) return "demo";
  return (l.attributes as { mode?: string } | null)?.mode === "partner" ? "partner" : "live";
}

export const partnerHref = (program: string, vertical: string, destination?: string) =>
  `/api/out?p=${encodeURIComponent(program)}&v=${encodeURIComponent(vertical)}${destination ? `&d=${encodeURIComponent(destination)}` : ""}`;
