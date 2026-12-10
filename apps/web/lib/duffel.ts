// Duffel (self-serve flights + stays). Server-only. Token from DUFFEL_ACCESS_TOKEN (Vercel env, never logged).
const BASE = "https://api.duffel.com";

export function duffelMode(): "test" | "live" | "missing" {
  const t = process.env.DUFFEL_ACCESS_TOKEN ?? "";
  if (!t) return "missing";
  return t.startsWith("duffel_test_") ? "test" : "live";
}

export async function duffel<T = any>(path: string, init: { method?: string; body?: unknown } = {}): Promise<{ status: number; ok: boolean; data?: T; error?: string; ms: number }> {
  const t0 = Date.now();
  const res = await fetch(BASE + path, {
    method: init.method ?? "GET",
    headers: {
      Authorization: `Bearer ${process.env.DUFFEL_ACCESS_TOKEN}`,
      "Duffel-Version": "v2",
      Accept: "application/json",
      "Accept-Encoding": "gzip",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
    },
    body: init.body ? JSON.stringify({ data: init.body }) : undefined,
    cache: "no-store",
  });
  const ms = Date.now() - t0;
  const json: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = json?.errors?.[0];
    return { status: res.status, ok: false, error: e ? `${e.code ?? ""} ${e.title ?? ""}: ${e.message ?? ""}`.trim() : res.statusText, ms };
  }
  return { status: res.status, ok: true, data: json?.data as T, ms };
}

const day = (offset: number) => new Date(Date.now() + offset * 864e5).toISOString().slice(0, 10);

/** End-to-end health check. Creates a sample order only with a test token. */
export async function duffelHealth({ order = false } = {}) {
  const mode = duffelMode();
  if (mode === "missing") return { mode, ok: false, error: "DUFFEL_ACCESS_TOKEN not set" };
  const out: Record<string, unknown> = { mode };

  const airlines = await duffel<any[]>("/air/airlines?limit=1");
  out.auth = { ok: airlines.ok, status: airlines.status, ms: airlines.ms, error: airlines.error };
  if (!airlines.ok) return { ...out, ok: false };

  const places = await duffel<any[]>("/places/suggestions?query=istanbul");
  out.places = { ok: places.ok, status: places.status, count: places.data?.length ?? 0, sample: places.data?.slice(0, 3).map((p: any) => `${p.type}:${p.iata_code ?? ""} ${p.name}`), error: places.error };

  const dep = day(30);
  const offers = await duffel<any>("/air/offer_requests?return_offers=true&supplier_timeout=15000", {
    method: "POST",
    body: { slices: [{ origin: "IST", destination: "LHR", departure_date: dep }], passengers: [{ type: "adult" }], cabin_class: "economy" },
  });
  const list: any[] = offers.data?.offers ?? [];
  const cheapest = [...list].sort((a, b) => Number(a.total_amount) - Number(b.total_amount))[0];
  out.flights = {
    ok: offers.ok, status: offers.status, ms: offers.ms, route: `IST-LHR ${dep}`, offers: list.length,
    airlines: [...new Set(list.map((o) => o.owner?.name))].slice(0, 8),
    cheapest: cheapest ? `${cheapest.total_amount} ${cheapest.total_currency} (${cheapest.owner?.name})` : null,
    error: offers.error,
  };

  const stays = await duffel<any>("/stays/search", {
    method: "POST",
    body: { rooms: 1, location: { radius: 3, geographic_coordinates: { latitude: 41.0082, longitude: 28.9784 } }, check_in_date: day(30), check_out_date: day(32), guests: [{ type: "adult" }, { type: "adult" }] },
  });
  const results: any[] = stays.data?.results ?? [];
  out.stays = {
    ok: stays.ok, status: stays.status, ms: stays.ms, city: "Istanbul (3 km)", results: results.length,
    sample: results.slice(0, 3).map((r) => `${r.accommodation?.name} · ${r.cheapest_rate_total_amount ?? ""} ${r.cheapest_rate_currency ?? ""}`),
    error: stays.error,
  };

  if (order && mode === "test" && offers.ok && list.length) {
    // Test mode only: Duffel Airways (ZZ) sandbox offer, paid from the test balance. No real money, no real person.
    const zz = list.find((o) => o.owner?.iata_code === "ZZ") ?? cheapest;
    const pax = offers.data.passengers?.[0];
    const o = await duffel<any>("/air/orders", {
      method: "POST",
      body: {
        type: "instant", selected_offers: [zz.id],
        payments: [{ type: "balance", currency: zz.total_currency, amount: zz.total_amount }],
        passengers: [{ id: pax.id, title: "mr", gender: "m", given_name: "Test", family_name: "Nefsandbox", born_on: "1990-01-01", email: "sandbox@neftravel.com", phone_number: "+442080160508" }],
      },
    });
    out.test_order = { ok: o.ok, status: o.status, ms: o.ms, booking_reference: o.data?.booking_reference, airline: zz.owner?.name, amount: `${zz.total_amount} ${zz.total_currency}`, error: o.error };
  }
  const parts = ["auth", "places", "flights", "stays", "test_order"].filter((k) => out[k]) as string[];
  return { ...out, ok: parts.every((k) => (out[k] as any).ok) };
}
