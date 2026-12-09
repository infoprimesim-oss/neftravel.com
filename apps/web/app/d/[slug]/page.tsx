import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CalendarDays, ExternalLink, Sparkles, Wallet } from "lucide-react";
import { ListingCard, PartnerOffer } from "@/components/listing-card";
import { VIcon } from "@/components/vicon";
import { getDestination, getListings, getLivePrograms, getVerticals, money, partnerHref } from "@/lib/data";
import { getLocale, MONTHS, t } from "@/lib/i18n";
import { getEsimPlans, planLabel } from "@/lib/primesim";

export const revalidate = 900;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const d = await getDestination((await params).slug);
  return d ? { title: `${d.city} — uçak, otel, transfer, eSIM`, description: d.summary.tr } : {};
}

export default async function DestinationPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ v?: string }> }) {
  const { slug } = await params;
  const { v } = await searchParams;
  const locale = await getLocale();
  const d = t[locale];
  const dest = await getDestination(slug);
  if (!dest) notFound();
  const [verts, listings, esim, programs] = await Promise.all([
    getVerticals(),
    getListings({ destination: slug, limit: 80 }),
    dest.iso2 ? getEsimPlans(dest.iso2, 6).catch(() => null) : Promise.resolve(null),
    getLivePrograms(),
  ]);
  const active = v && verts.some((x) => x.slug === v) ? v : null;
  const shown = verts.filter((x) => x.slug !== "esim" && x.slug !== "insurance" && (!active || x.slug === active));
  const q = locale === "tr" ? `${dest.city} için 5 günlük bir seyahat planla: uçuş, otel, transfer, eSIM ve en iyi deneyimler.` : `Plan a 5-day trip to ${dest.city}: flights, hotel, transfer, eSIM and the best experiences.`;

  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink text-ivory">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={dest.hero_image ?? ""} alt={dest.city} className="absolute inset-0 -z-10 h-full w-full object-cover opacity-60" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/40 to-ink/10" />
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-32">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-gold-2">{dest.country} · {dest.region}</p>
          <h1 className="display text-6xl md:text-8xl">{dest.city}</h1>
          <p className="mt-3 max-w-xl text-lg text-ivory/80">{dest.summary[locale]}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href={`/plan?q=${encodeURIComponent(q)}`} className="btn-gold"><Sparkles className="size-4" />{d.buildTrip}</Link>
            {dest.best_months.length > 0 && <span className="chip glass !py-2"><CalendarDays className="size-3.5" />{d.bestMonths}: {dest.best_months.map((m) => MONTHS[locale][m - 1]).join(", ")}</span>}
            {dest.avg_daily_budget_usd && <span className="chip glass !py-2"><Wallet className="size-3.5" />{d.dailyBudget}: ~{money(dest.avg_daily_budget_usd)}</span>}
          </div>
        </div>
      </section>

      <nav className="sticky top-16 z-30 border-b border-black/5 bg-ivory/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-5 py-3">
          <Link href={`/d/${slug}`} className={`chip shrink-0 !py-2 border ${!active ? "border-ink bg-ink text-ivory" : "border-ink/10"}`}>{locale === "tr" ? "Tümü" : "All"}</Link>
          {verts.map((x) => (
            <Link key={x.slug} href={`/d/${slug}?v=${x.slug}`} className={`chip shrink-0 !py-2 border ${active === x.slug ? "border-ink bg-ink text-ivory" : "border-ink/10 text-ink/70"}`}>
              <VIcon v={x.slug} className="size-3.5" />{x.names[locale]}
            </Link>
          ))}
        </div>
      </nav>

      <div className="mx-auto max-w-7xl space-y-16 px-5 py-12">
        {(!active || active === "esim") && (
          <section>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-3 text-2xl font-bold"><VIcon v="esim" className="size-6 text-gold" />eSIM · {dest.city}<span className="chip bg-emerald-50 text-emerald-700">● {d.live} · primeSIM</span></h2>
              {esim && <a href={esim.storeUrl} className="hidden text-sm font-semibold text-sea sm:flex sm:items-center sm:gap-1">{locale === "tr" ? "Tüm paketler" : "All plans"}<ExternalLink className="size-3.5" /></a>}
            </div>
            {esim && esim.plans.length ? (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
                {esim.plans.map((p) => (
                  <a key={p.id} href={esim.storeUrl} className="card flex flex-col gap-1 p-4 transition hover:-translate-y-0.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-mute">{p.product_line === "unlimited" ? (locale === "tr" ? "Sınırsız" : "Unlimited") : "Data"}</span>
                    <span className="font-bold">{planLabel(p, locale)}</span>
                    <span className="mt-2 text-2xl font-bold">{money(Number(p.retail_price_usd))}</span>
                    <span className="text-xs font-semibold text-sea">{d.bookEsim} →</span>
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-mute">{locale === "tr" ? "Bu ülke için yerel paket bulunamadı; bölgesel/global paketlere bakın." : "No local plan for this country; see regional/global plans."}</p>
            )}
          </section>
        )}

        {shown.map((x) => {
          const items = listings.filter((l) => l.vertical === x.slug);
          const partners = programs.filter((p) => p.verticals.includes(x.slug));
          if (!items.length && !partners.length) return null;
          return (
            <section key={x.slug}>
              <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold"><VIcon v={x.slug} className="size-6 text-gold" />{x.names[locale]}<span className="text-sm font-normal text-mute">{x.taglines[locale]}</span></h2>
              {partners.length > 0 && (
                <div className="mb-4">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-sea">{d.partnersTitle}</p>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {partners.map((p) => <PartnerOffer key={p.slug} name={p.name} href={partnerHref(p.slug, x.slug, dest.slug)} city={dest.city} vertical={x.slug} locale={locale} />)}
                  </div>
                </div>
              )}
              {items.length > 0 && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{items.map((l) => <ListingCard key={l.id} l={l} locale={locale} />)}</div>}
            </section>
          );
        })}
        {programs.length > 0 && <p className="text-xs text-mute">{d.partnerNote}</p>}
        <p className="rounded-2xl bg-sand/70 p-4 text-sm text-mute">{d.demoNote}</p>
      </div>
    </>
  );
}
