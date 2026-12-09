import { ExternalLink, Star } from "lucide-react";
import { money, type Listing } from "@/lib/data";
import { t, type Locale } from "@/lib/i18n";
import { VIcon } from "./vicon";

export function ListingCard({ l, locale }: { l: Listing; locale: Locale }) {
  const d = t[locale];
  const live = !l.is_demo && !!l.deeplink;
  return (
    <article className="card group flex flex-col overflow-hidden">
      <div className="relative h-40 overflow-hidden bg-sand">
        {l.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={l.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-ink to-sea"><VIcon v={l.vertical} className="size-12 text-gold" /></div>
        )}
        <span className={`chip absolute left-3 top-3 ${live ? "bg-emerald-500 text-white" : "bg-white/90 text-ink"}`}>{live ? `● ${d.live}` : d.demo}</span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-mute"><VIcon v={l.vertical} className="size-3.5" />{l.provider}</div>
        <h3 className="font-semibold leading-snug">{l.title}</h3>
        {l.subtitle && <p className="text-sm text-mute">{l.subtitle}</p>}
        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            {l.rating != null && (
              <div className="flex items-center gap-1 text-xs text-mute"><Star className="size-3.5 fill-gold text-gold" />{l.rating} · {l.review_count?.toLocaleString()}</div>
            )}
            <div className="text-xl font-bold">{l.price_usd != null ? money(Number(l.price_usd)) : d.soon}{l.price_usd != null && <span className="text-xs font-medium text-mute"> / {l.price_unit}</span>}</div>
          </div>
          {live ? (
            <a href={`/api/out?l=${l.id}`} className="btn-gold !px-4 !py-2" rel="nofollow">{l.vertical === "esim" ? d.bookEsim : d.view}<ExternalLink className="size-3.5" /></a>
          ) : (
            <span className="text-xs font-medium text-mute">{d.soon}</span>
          )}
        </div>
      </div>
    </article>
  );
}
