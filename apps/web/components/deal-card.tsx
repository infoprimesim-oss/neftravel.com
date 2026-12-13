import { ExternalLink } from "lucide-react";
import type { Deal } from "@/lib/deals";
import { aviasalesUrl } from "@/lib/travelpayouts";

const TRY = (n: number) => new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(n);

export function DealCard({ d, origin, locale }: { d: Deal; origin: string; locale: "tr" | "en" }) {
  const tr = locale === "tr";
  const date = new Date(d.fare.departure_at).toLocaleDateString(tr ? "tr-TR" : "en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
  return (
    <article className="card group flex overflow-hidden">
      <div className="relative w-32 shrink-0 bg-sand sm:w-40">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {d.image && <img src={d.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-mute">{origin} → {d.iata}</p>
        <h3 className="text-lg font-bold">{d.city}</h3>
        <p className="text-sm text-mute">{d.country} · {date} · {d.fare.transfers ? `${d.fare.transfers} ${tr ? "aktarma" : "stop"}` : tr ? "aktarmasız" : "direct"}</p>
        <div className="mt-auto flex items-end justify-between pt-2">
          <div><p className="text-xs text-mute">{tr ? "tek yön, kişi başı" : "one way, per person"}</p><p className="text-2xl font-bold">{TRY(d.fare.price)}</p></div>
          <a href={`/api/out?p=tp-aviasales&v=flights&d=${d.slug}&u=${encodeURIComponent(aviasalesUrl(d.fare.link))}`} rel="sponsored nofollow" className="btn-gold !px-4 !py-2">{tr ? "Fırsatı gör" : "View deal"}<ExternalLink className="size-3.5" /></a>
        </div>
      </div>
    </article>
  );
}
