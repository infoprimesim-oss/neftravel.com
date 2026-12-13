import Link from "next/link";
import { ArrowRight, Bot, Check, Layers, Plane, Signal, Sparkles, Wallet, Zap, HeartHandshake } from "lucide-react";
import { HeroSearch } from "@/components/hero-search";
import { VIcon } from "@/components/vicon";
import { WaitlistForm } from "@/components/waitlist-form";
import { getDestinations, getPublicAgents, getVerticals } from "@/lib/data";
import { DealCard } from "@/components/deal-card";
import { getDeals } from "@/lib/deals";
import { getLocale, t } from "@/lib/i18n";

export const revalidate = 600;

const WHY_ICONS = [Check, Layers, Signal, Plane, Bot, Wallet];

export default async function Home() {
  const locale = await getLocale();
  const d = t[locale];
  const [verts, dests, agents, deals] = await Promise.all([getVerticals(), getDestinations(), getPublicAgents(), getDeals("IST").catch(() => [])]);
  const featured = dests.filter((x) => x.is_featured).slice(0, 8);

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-ink text-ivory">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=2400&q=80" alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/40 via-ink/70 to-ink" />
        <div className="mx-auto max-w-7xl px-5 pb-20 pt-20 md:pb-28 md:pt-28">
          <p className="chip mb-6 border border-gold/40 bg-gold/10 text-gold-2"><Sparkles className="size-3.5" />{d.heroKicker}</p>
          <h1 className="display max-w-4xl whitespace-pre-line text-5xl leading-[1.02] md:text-7xl lg:text-8xl">{d.heroTitle}</h1>
          <p className="mt-6 max-w-2xl text-lg text-ivory/75">{d.heroSub}</p>
          <div className="mt-10 max-w-4xl">
            <HeroSearch locale={locale} labels={{ ask: d.askPlaceholder, askCta: d.askCta, where: d.where, search: d.searchCta }} />
          </div>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-ivory/60">
            <span className="flex items-center gap-2"><Check className="size-4 text-gold" />11 {locale === "tr" ? "hizmet" : "services"}</span>
            <span className="flex items-center gap-2"><Check className="size-4 text-gold" />190+ {locale === "tr" ? "ülkede eSIM" : "eSIM countries"}</span>
            <span className="flex items-center gap-2"><Check className="size-4 text-gold" />{agents.length} AI {locale === "tr" ? "ajan" : "agents"}</span>
            <span className="flex items-center gap-2"><Check className="size-4 text-gold" />{locale === "tr" ? "Gizli ücret yok" : "No hidden fees"}</span>
          </div>
        </div>
      </section>

      {/* DEALS */}
      {deals.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pt-16">
          <div className="mb-6 flex items-end justify-between gap-6">
            <div>
              <h2 className="display text-4xl md:text-5xl">{locale === "tr" ? "Fırsatlar" : "Deals"}</h2>
              <p className="mt-1 text-mute">{locale === "tr" ? "İstanbul çıkışlı en ucuz gerçek fiyatlar · partner sitesinde tamamlanır" : "Cheapest real fares from Istanbul · completed on the partner site"}</p>
            </div>
            <Link href="/firsatlar" className="flex items-center gap-1 text-sm font-semibold text-sea">{locale === "tr" ? "Tüm fırsatlar" : "All deals"}<ArrowRight className="size-4" /></Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{deals.slice(0, 6).map((x) => <DealCard key={x.slug} d={x} origin="IST" locale={locale} />)}</div>
        </section>
      )}

      {/* VERTICALS */}
      <section className="mx-auto max-w-7xl px-5 py-20">
        <div className="mb-10 flex items-end justify-between gap-6">
          <h2 className="display text-4xl md:text-5xl">{d.allVerticals}</h2>
          <Link href="/plan" className="hidden text-sm font-semibold text-sea md:flex md:items-center md:gap-1">{d.nav.plan}<ArrowRight className="size-4" /></Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {verts.map((v) => (
            <Link key={v.slug} href={`/v/${v.slug}`} className="card group flex flex-col gap-3 p-5 transition hover:-translate-y-0.5">
              <div className="flex items-center justify-between">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-ink text-gold transition group-hover:bg-gold group-hover:text-ink"><VIcon v={v.slug} className="size-5" /></span>
                {v.status === "live" ? <span className="chip bg-emerald-50 text-emerald-700">● {d.live}</span> : <span className="chip bg-sand text-ink/60">{d.soon}</span>}
              </div>
              <div>
                <h3 className="font-bold">{v.names[locale]}</h3>
                <p className="text-sm text-mute">{v.taglines[locale]}</p>
              </div>
            </Link>
          ))}
          <Link href="/plan" className="card flex flex-col justify-between gap-3 bg-ink p-5 text-ivory">
            <Sparkles className="size-6 text-gold" />
            <div><h3 className="font-bold">{locale === "tr" ? "Hepsi tek planda" : "All in one plan"}</h3><p className="text-sm text-ivory/60">NEF Concierge →</p></div>
          </Link>
        </div>
      </section>

      {/* WHY */}
      <section className="bg-sand/60 py-20">
        <div className="mx-auto max-w-7xl px-5">
          <h2 className="display text-4xl md:text-5xl">{d.whyTitle}</h2>
          <p className="mt-3 max-w-2xl text-lg text-mute">{d.whySub}</p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {d.why.map(([title, body], i) => {
              const I = WHY_ICONS[i];
              return (
                <div key={title} className="card p-6">
                  <I className="size-6 text-gold" />
                  <h3 className="mt-4 text-lg font-bold">{title}</h3>
                  <p className="mt-1 text-mute">{body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* DESTINATIONS */}
      <section id="destinations" className="mx-auto max-w-7xl px-5 py-20">
        <h2 className="display mb-10 text-4xl md:text-5xl">{d.featured}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((x, i) => (
            <Link key={x.slug} href={`/d/${x.slug}`} className={`group relative overflow-hidden rounded-3xl ${i === 0 ? "sm:col-span-2 sm:row-span-2 min-h-[420px]" : "min-h-[200px]"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={x.hero_image ?? ""} alt={x.city} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
              <div className="absolute bottom-0 p-5 text-ivory">
                <p className="text-xs font-semibold uppercase tracking-widest text-gold-2">{x.country}</p>
                <h3 className="display text-3xl">{x.city}</h3>
                {i === 0 && <p className="mt-1 max-w-sm text-sm text-ivory/75">{x.summary[locale]}</p>}
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {dests.filter((x) => !x.is_featured).map((x) => (
            <Link key={x.slug} href={`/d/${x.slug}`} className="chip border border-ink/10 !py-2 text-ink/75 hover:border-ink/40">{x.city}</Link>
          ))}
        </div>
      </section>

      {/* AI TEAM */}
      <section className="bg-ink py-20 text-ivory">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-2">
          <div>
            <p className="chip mb-5 bg-gold/15 text-gold-2"><Bot className="size-3.5" />NEF AI Workforce</p>
            <h2 className="display text-4xl md:text-5xl">{d.agentsTitle}</h2>
            <p className="mt-4 text-lg text-ivory/70">{d.agentsSub}</p>
            <Link href="/agents" className="btn-gold mt-8">{d.meetAgents}<ArrowRight className="size-4" /></Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {agents.filter((a) => a.division !== "vertical").slice(0, 8).map((a) => (
              <div key={a.slug} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p className="text-sm font-bold">{a.name.split(" — ")[0]}</p>
                <p className="text-xs text-ivory/55">{a.name.split(" — ")[1] ?? a.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WAITLIST */}
      <section className="mx-auto max-w-7xl px-5 py-20">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-sea to-ink p-10 text-ivory md:p-16">
          <HeartHandshake className="absolute -right-6 -top-6 size-48 text-white/5" />
          <h2 className="display text-4xl md:text-5xl">{d.waitlistTitle}</h2>
          <p className="mb-8 mt-3 max-w-xl text-ivory/75">{d.waitlistSub}</p>
          <WaitlistForm locale={locale} labels={{ email: d.email, join: d.join, joined: d.joined }} />
          <p className="mt-6 flex items-center gap-2 text-xs text-ivory/50"><Zap className="size-3.5" />{d.demoNote}</p>
        </div>
      </section>
    </>
  );
}
