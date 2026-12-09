import { ExternalLink, Star } from "lucide-react";
import { listingMode, money, type Listing } from "@/lib/data";
import { t, type Locale } from "@/lib/i18n";
import { VIcon } from "./vicon";

const BADGE = {
  live: "bg-emerald-500 text-white",
  partner: "bg-sea text-white",
  demo: "bg-white/90 text-ink",
} as const;

export function ListingCard({ l, locale }: { l: Listing; locale: Locale }) {
  const d = t[locale];
  const mode = listingMode(l);
  const badge = mode === "live" ? `● ${d.live}` : mode === "partner" ? d.partner : d.demo;
  return (
    <article className="card group flex flex-col overflow-hidden">
      <div className="relative h-40 overflow-hidden bg-sand">
        {l.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={l.image} alt="" loading="lazy" className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${mode === "demo" ? "opacity-80 grayscale-[35%]" : ""}`} />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-ink to-sea"><VIcon v={l.vertical} className="size-12 text-gold" /></div>
        )}
        <span className={`chip absolute left-3 top-3 ${BADGE[mode]}`}>{badge}</span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-mute"><VIcon v={l.vertical} className="size-3.5" />{l.provider}</div>
        <h3 className="font-semibold leading-snug">{l.title}</h3>
        {l.subtitle && <p className="text-sm text-mute">{l.subtitle}</p>}
        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            {l.rating != null && mode !== "demo" && (
              <div className="flex items-center gap-1 text-xs text-mute"><Star className="size-3.5 fill-gold text-gold" />{l.rating} · {l.review_count?.toLocaleString()}</div>
            )}
            <div className={`text-xl font-bold ${mode === "demo" ? "text-ink/50" : ""}`}>
              {l.price_usd != null ? money(Number(l.price_usd)) : d.soon}
              {l.price_usd != null && <span className="text-xs font-medium text-mute"> / {l.price_unit}</span>}
            </div>
          </div>
          {mode === "demo" ? (
            <span className="text-xs font-medium text-mute">{d.soon}</span>
          ) : (
            <a href={`/api/out?l=${l.id}`} className="btn-gold !px-4 !py-2" rel={mode === "partner" ? "sponsored nofollow" : "nofollow"}>
              {l.vertical === "esim" ? d.bookEsim : d.view}<ExternalLink className="size-3.5" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function PartnerOffer({ name, href, city, vertical, locale }: { name: string; href: string; city: string; vertical: string; locale: Locale }) {
  const d = t[locale];
  const label = locale === "tr" ? `${name} ${d.partnerCta}` : `${d.partnerCta} ${name}`;
  return (
    <a href={href} rel="sponsored nofollow" className="card flex items-center justify-between gap-3 p-4 transition hover:-translate-y-0.5">
      <span className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-sea text-white"><VIcon v={vertical} className="size-5" /></span>
        <span>
          <span className="block font-semibold">{city} · {label}</span>
          <span className="block text-xs text-mute">{d.partner}</span>
        </span>
      </span>
      <ExternalLink className="size-4 text-sea" />
    </a>
  );
}
