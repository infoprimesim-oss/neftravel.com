import { NextResponse } from "next/server";
import { nef, svc } from "@/lib/supabase";
import { partnerLinkFor } from "@/lib/travelpayouts";

/**
 * Outbound redirect to a partner, logged without personal data.
 *  - ?l=<listing id>                      → listing deeplink (primeSIM eSIM or partner listing)
 *  - ?p=<program>&v=<vertical>&d=<dest>    → official affiliate program link built from its template
 * Template placeholders: {city} {country} {iso2} {aid} {subid}
 * network=travelpayouts: the template is the brand URL, converted per click with the Partner Links API (sub_id = subId)
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const home = NextResponse.redirect(new URL("/", req.url));
  const page = (req.headers.get("referer") ?? "").replace(/^https?:\/\/[^/]+/, "").slice(0, 200);
  const subId = `nef${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

  const listingId = url.searchParams.get("l");
  if (listingId) {
    if (!/^[0-9a-f-]{36}$/i.test(listingId)) return home;
    const { data } = await nef.from("listings").select("id,deeplink,vertical,provider,destination_slug,is_demo").eq("id", listingId).maybeSingle();
    if (!data?.deeplink || data.is_demo) return home;
    await svc("svc_log_outbound", {
      p_kind: "listing", p_listing: data.id, p_program: null, p_vertical: data.vertical, p_destination: data.destination_slug,
      p_provider: data.provider, p_page: page, p_sub: subId,
    }).catch(() => {});
    return NextResponse.redirect(data.deeplink, 302);
  }

  const programSlug = url.searchParams.get("p");
  if (programSlug && /^[a-z0-9-]{2,40}$/.test(programSlug)) {
    const vertical = url.searchParams.get("v") ?? "";
    const destSlug = url.searchParams.get("d") ?? "";
    const program = await svc<{ status: string; name: string; network: string | null; affiliate_id: string | null; link_template: string | null; verticals: string[] } | null>(
      "svc_program_get", { p_slug: programSlug },
    ).catch(() => null);
    if (!program || program.status !== "live" || !program.link_template) return home;
    let city = "", country = "", iso2 = "";
    if (destSlug) {
      const { data: d } = await nef.from("destinations").select("city,country,iso2").eq("slug", destSlug).maybeSingle();
      if (d) { city = d.city; country = d.country; iso2 = d.iso2 ?? ""; }
    }
    const target = program.link_template
      .replaceAll("{city}", encodeURIComponent(city))
      .replaceAll("{country}", encodeURIComponent(country))
      .replaceAll("{iso2}", encodeURIComponent(iso2))
      .replaceAll("{aid}", encodeURIComponent(program.affiliate_id ?? ""))
      .replaceAll("{subid}", encodeURIComponent(subId));
    if (!target.startsWith("https://")) return home;
    // Optional deep link (?u=) for Travelpayouts brands: only on the brand's own domain.
    let finalTarget = target;
    const deep = url.searchParams.get("u");
    if (deep && program.network === "travelpayouts") {
      try {
        const want = new URL(target).hostname.replace(/^www\./, "");
        const got = new URL(deep);
        if (got.protocol === "https:" && (got.hostname === want || got.hostname.endsWith("." + want))) finalTarget = got.toString();
      } catch { /* ignore malformed deep link */ }
    }
    // Travelpayouts brands: link_template is the brand URL; convert it to a tracked partner link via the official API.
    // If conversion fails the visitor still reaches the brand (untracked) rather than a dead end.
    const dest = program.network === "travelpayouts" ? (await partnerLinkFor(finalTarget, subId)) ?? finalTarget : finalTarget;
    await svc("svc_log_outbound", {
      p_kind: "program", p_listing: null, p_program: programSlug, p_vertical: vertical.slice(0, 30), p_destination: destSlug.slice(0, 60),
      p_provider: program.name, p_page: page, p_sub: subId,
    }).catch(() => {});
    return NextResponse.redirect(dest, 302);
  }

  return home;
}
