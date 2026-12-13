// Travelpayouts (official affiliate network). Server-only. Token: TRAVELPAYOUTS_TOKEN (Vercel env, never logged).
// marker = partner account ID, trs = project (traffic source) ID. Both appear in public affiliate links, so they are not secrets.
export const TP_MARKER = Number(process.env.TRAVELPAYOUTS_MARKER ?? 819343);
export const TP_TRS = Number(process.env.TRAVELPAYOUTS_TRS ?? 614177);
const API = "https://api.travelpayouts.com";

async function tp(path: string, init: { method?: string; body?: unknown; revalidate?: number } = {}) {
  const t0 = Date.now();
  const res = await fetch(API + path, {
    method: init.method ?? "GET",
    headers: { "X-Access-Token": process.env.TRAVELPAYOUTS_TOKEN ?? "", Accept: "application/json", ...(init.body ? { "Content-Type": "application/json" } : {}) },
    body: init.body ? JSON.stringify(init.body) : undefined,
    ...(init.revalidate ? { next: { revalidate: init.revalidate } } : { cache: "no-store" as const }),
    signal: AbortSignal.timeout(4000),
  });
  const json: any = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, json, ms: Date.now() - t0 };
}

/** Cached real fares from Aviasales searches (2-7 days old). Use for static pages, always with the "seen at" date. */
export async function cheapestFares(origin: string, destination: string, month: string, currency = "try", limit = 5, revalidate?: number) {
  const q = new URLSearchParams({ origin, destination, departure_at: month, sorting: "price", limit: String(limit), currency, one_way: "true" });
  return tp(`/aviasales/v3/prices_for_dates?${q}`, { revalidate });
}

export type Fare = {
  origin: string; destination: string; origin_airport: string; destination_airport: string; price: number; airline: string;
  flight_number: string | number; departure_at: string; return_at?: string; transfers: number; return_transfers?: number;
  duration?: number; duration_to?: number; duration_back?: number; link: string;
};

/** Flight search from the Aviasales cache: real fares seen in recent searches (not live availability). */
export async function searchFares(p: { origin: string; destination: string; depart: string; ret?: string; direct?: boolean; limit?: number }) {
  const q = new URLSearchParams({
    origin: p.origin, destination: p.destination, departure_at: p.depart, sorting: "price", currency: "try",
    limit: String(p.limit ?? 30), one_way: p.ret ? "false" : "true", direct: p.direct ? "true" : "false",
  });
  if (p.ret) q.set("return_at", p.ret);
  const r = await tp(`/aviasales/v3/prices_for_dates?${q}`, { revalidate: 1800 });
  return { ok: r.ok && r.json?.success !== false, fares: (r.json?.data ?? []) as Fare[] };
}

export const aviasalesUrl = (link: string) => (link.startsWith("http") ? link : `https://www.aviasales.com${link}`);

/** Converts brand URLs into tracked partner links via the official Partner Links API (max 10 per call). */
export async function partnerLinks(urls: { url: string; sub_id?: string }[], shorten = false) {
  return tp("/links/v1/create", { method: "POST", body: { trs: TP_TRS, marker: TP_MARKER, shorten, links: urls.slice(0, 10) } });
}

export async function travelpayoutsHealth() {
  if (!process.env.TRAVELPAYOUTS_TOKEN) return { ok: false, configured: false, error: "TRAVELPAYOUTS_TOKEN not set" };
  const d = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 7);
  const fares = await cheapestFares("IST", "LON", d);
  const rows: any[] = fares.json?.data ?? [];
  const brands = [
    "https://www.aviasales.com/", "https://www.discovercars.com/", "https://kiwitaxi.com/", "https://gettransfer.com/",
    "https://www.getyourguide.com/", "https://www.klook.com/", "https://www.tiqets.com/", "https://www.trip.com/",
    "https://www.booking.com/", "https://www.omio.com/",
  ];
  const links = await partnerLinks(brands.map((url) => ({ url, sub_id: "nef_health" })));
  const per: any[] = links.json?.result?.links ?? [];
  return {
    configured: true, marker: TP_MARKER, trs: TP_TRS,
    data_api: {
      ok: fares.ok && fares.json?.success !== false, status: fares.status, ms: fares.ms, query: `IST-LON ${d} (TRY)`, results: rows.length,
      cheapest: rows[0] ? `${rows[0].price} TRY · ${rows[0].airline} · ${rows[0].departure_at} · aktarma ${rows[0].transfers}` : null,
      error: fares.ok ? undefined : JSON.stringify(fares.json).slice(0, 200),
    },
    partner_links: {
      ok: links.ok && links.json?.code === "success", status: links.status, ms: links.ms,
      error: links.ok ? undefined : JSON.stringify(links.json).slice(0, 300),
      brands: per.map((l) => ({ brand: new URL(l.url).hostname.replace(/^www\./, ""), ok: l.code === "success", note: l.code === "success" ? "bağlı" : (l.message ?? l.code) })),
    },
    ok: fares.ok && links.ok,
  };
}

/** One tracked partner link for a brand URL (used by /api/out at click time). Falls back to null on any failure. */
export async function partnerLinkFor(url: string, subId: string): Promise<string | null> {
  try {
    const r = await partnerLinks([{ url, sub_id: subId }], false);
    const l = r.json?.result?.links?.[0];
    return r.ok && l?.code === "success" && typeof l.partner_url === "string" && l.partner_url.startsWith("https://") ? l.partner_url : null;
  } catch { return null; }
}

/** Which brands the project can link to right now (Partner Links API, 10 per call). */
export async function brandAccess(urls: string[]) {
  const out: { brand: string; ok: boolean; note: string }[] = [];
  for (let i = 0; i < urls.length; i += 10) {
    const r = await partnerLinks(urls.slice(i, i + 10).map((url) => ({ url, sub_id: "nef_health" })));
    for (const l of (r.json?.result?.links ?? []) as any[])
      out.push({ brand: new URL(l.url).hostname.replace(/^www\./, ""), ok: l.code === "success", note: l.code === "success" ? "bağlı" : (l.message ?? l.code) });
    if (!r.ok) out.push({ brand: `batch-${i / 10}`, ok: false, note: JSON.stringify(r.json).slice(0, 160) });
  }
  return out;
}
export const CANDIDATE_BRANDS = [
  "https://www.discovercars.com/", "https://www.getyourguide.com/", "https://www.trip.com/", "https://www.omio.com/",
  "https://www.agoda.com/", "https://12go.asia/", "https://localrent.com/", "https://www.economybookings.com/",
  "https://www.qeeq.com/", "https://www.welcomepickups.com/", "https://intui.travel/", "https://ektatraveling.com/",
  "https://www.airhelp.com/", "https://wegotrip.com/", "https://radicalstorage.com/", "https://www.hotels.com/",
  "https://www.expedia.com/", "https://www.rentalcars.com/", "https://www.booking.com/", "https://www.viator.com/",
];
