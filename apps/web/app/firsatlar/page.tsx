import type { Metadata } from "next";
import Link from "next/link";
import { Info } from "lucide-react";
import { DealCard } from "@/components/deal-card";
import { getDeals } from "@/lib/deals";
import { getLocale } from "@/lib/i18n";

export const revalidate = 21600;
export const metadata: Metadata = {
  title: "Uçuş fırsatları · NEF Travel",
  description: "İstanbul ve Ankara çıkışlı en ucuz gerçek uçuş fiyatları: Dubai, Londra, Paris, Roma, Tokyo ve daha fazlası. Fiyatlar güncel aramalardan, partner sitesinde tamamlanır.",
};

const ORIGINS = [{ code: "IST", tr: "İstanbul", en: "Istanbul" }, { code: "SAW", tr: "İstanbul Sabiha Gökçen", en: "Istanbul Sabiha Gökçen" }, { code: "ESB", tr: "Ankara", en: "Ankara" }, { code: "ADB", tr: "İzmir", en: "Izmir" }];

export default async function DealsPage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const { from } = await searchParams;
  const locale = await getLocale();
  const tr = locale === "tr";
  const origin = ORIGINS.find((o) => o.code === from)?.code ?? "IST";
  const deals = await getDeals(origin);
  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-10">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">{tr ? "Fırsatlar" : "Deals"}</p>
      <h1 className="display text-4xl md:text-5xl">{tr ? "Size özel uçuş fırsatları" : "Flight deals for you"}</h1>
      <p className="mt-2 max-w-2xl text-mute">{tr ? "Bu ay ve gelecek ay için destinasyon başına bulunan en ucuz tek yön fiyat." : "The cheapest one-way fare found per destination for this month and next."}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {ORIGINS.map((o) => (
          <Link key={o.code} href={`/firsatlar?from=${o.code}`} className={`chip border ${o.code === origin ? "border-ink bg-ink text-ivory" : "border-ink/15 bg-white"}`}>{tr ? o.tr : o.en} ({o.code})</Link>
        ))}
      </div>
      <p className="mt-4 flex items-start gap-2 rounded-xl bg-sand/60 p-3 text-xs text-ink/70">
        <Info className="mt-0.5 size-4 shrink-0" />
        {tr ? "Fiyatlar Aviasales'te son günlerde yapılan gerçek aramalardan gelir ve 6 saatte bir yenilenir. Güncel fiyat ve koltuk partner sitesinde doğrulanır; rezervasyon orada tamamlanır." : "Prices come from real Aviasales searches in recent days and refresh every 6 hours. The current price and seats are confirmed on the partner site, where booking is completed."}
      </p>
      {deals.length ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2">{deals.map((d) => <DealCard key={d.slug} d={d} origin={origin} locale={locale} />)}</div>
      ) : (
        <p className="mt-6 text-sm text-mute">{tr ? "Şu an gösterilecek fırsat yok; kısa süre sonra tekrar bakın." : "No deals to show right now; check back shortly."}</p>
      )}
    </div>
  );
}
