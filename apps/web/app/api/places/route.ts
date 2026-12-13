// City / airport autocomplete from the public Travelpayouts places API (no token, no personal data).
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const q = (sp.get("q") ?? "").trim().slice(0, 60);
  const locale = sp.get("l") === "en" ? "en" : "tr";
  if (q.length < 2) return Response.json([]);
  const u = new URL("https://autocomplete.travelpayouts.com/places2");
  u.searchParams.set("term", q);
  u.searchParams.set("locale", locale);
  u.searchParams.append("types[]", "city");
  u.searchParams.append("types[]", "airport");
  try {
    const r = await fetch(u, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(3000) });
    const rows: any[] = await r.json();
    return Response.json(
      rows.slice(0, 8).map((p) => ({ code: p.code, name: p.name, city: p.city_name ?? p.name, country: p.country_name, cc: p.country_code, type: p.type })),
      { headers: { "cache-control": "public, max-age=3600" } },
    );
  } catch {
    return Response.json([]);
  }
}
