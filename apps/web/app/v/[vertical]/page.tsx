import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { ListingCard, PartnerOffer } from "@/components/listing-card";
import { VIcon } from "@/components/vicon";
import { getDestinations, getListings, getLivePrograms, getVerticals, partnerHref } from "@/lib/data";
import { getLocale, t } from "@/lib/i18n";

export const revalidate = 900;

export async function generateMetadata({ params }: { params: Promise<{ vertical: string }> }): Promise<Metadata> {
  const { vertical } = await params;
  const v = (await getVerticals()).find((x) => x.slug === vertical);
  if (!v) return {};
  // Sample-only verticals stay out of search engines until real inventory (live or official partner) exists.
  const indexable = v.status === "live" || v.status === "partner";
  return { title: v.names.tr, description: v.taglines.tr, robots: indexable ? undefined : { index: false, follow: true } };
}

export default async function VerticalPage({ params, searchParams }: { params: Promise<{ vertical: string }>; searchParams: Promise<{ d?: string }> }) {
  const { vertical } = await params;
  const { d: destSlug } = await searchParams;
  const locale = await getLocale();
  const dict = t[locale];
  const [verts, dests] = await Promise.all([getVerticals(), getDestinations()]);
  const v = verts.find((x) => x.slug === vertical);
  if (!v) notFound();
  const [listings, programs] = await Promise.all([getListings({ vertical, destination: destSlug, limit: 48 }), getLivePrograms()]);
  const partners = programs.filter((p) => p.verticals.includes(vertical));
  const destCity = dests.find((x) => x.slug === destSlug)?.city;

  return (
    <>
      <section className="bg-ink text-ivory">
        <div className="mx-auto max-w-7xl px-5 py-16">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-gold text-ink"><VIcon v={v.slug} className="size-7" /></span>
          <h1 className="display mt-6 text-5xl md:text-7xl">{v.names[locale]}</h1>
          <p className="mt-3 max-w-xl text-lg text-ivory/70">{v.taglines[locale]}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {v.status === "live" ? <span className="chip bg-emerald-500 text-white">● {dict.live} · {v.live_partner}</span> : v.status === "partner" ? <span className="chip bg-sea text-white">{dict.partner}</span> : <span className="chip glass">{dict.soon}</span>}
            <Link href={`/plan?q=${encodeURIComponent(`${v.names[locale]}: `)}`} className="btn-gold !py-2"><Sparkles className="size-4" />{dict.nav.plan}</Link>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8 flex gap-1.5 overflow-x-auto pb-1">
          <Link href={`/v/${vertical}`} className={`chip shrink-0 !py-2 border ${!destSlug ? "border-ink bg-ink text-ivory" : "border-ink/10"}`}>{locale === "tr" ? "Tüm destinasyonlar" : "All destinations"}</Link>
          {dests.map((x) => (
            <Link key={x.slug} href={`/v/${vertical}?d=${x.slug}`} className={`chip shrink-0 !py-2 border ${destSlug === x.slug ? "border-ink bg-ink text-ivory" : "border-ink/10 text-ink/70"}`}>{x.city}</Link>
          ))}
        </div>
        {partners.length > 0 && (
          <div className="mb-8">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-sea">{dict.partnersTitle}</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {partners.map((p) => <PartnerOffer key={p.slug} name={p.name} href={partnerHref(p.slug, vertical, destSlug)} city={destCity ?? (locale === "tr" ? "Tüm destinasyonlar" : "All destinations")} vertical={vertical} locale={locale} />)}
            </div>
            <p className="mt-2 text-xs text-mute">{dict.partnerNote}</p>
          </div>
        )}
        {listings.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{listings.map((l) => <ListingCard key={l.id} l={l} locale={locale} />)}</div>
        ) : (
          <p className="text-mute">{locale === "tr" ? "Bu seçim için henüz ürün yok. AI Concierge ile plan oluşturabilirsin." : "No products for this selection yet. Try the AI Concierge."}</p>
        )}
        <p className="mt-10 rounded-2xl bg-sand/70 p-4 text-sm text-mute">{dict.demoNote}</p>
      </div>
    </>
  );
}
