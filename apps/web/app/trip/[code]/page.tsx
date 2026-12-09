import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { VIcon } from "@/components/vicon";
import { money } from "@/lib/data";
import { getLocale } from "@/lib/i18n";
import { nef } from "@/lib/supabase";

type Plan = {
  title: string; destination?: string; travellers?: number; estimated_total_usd?: number; notes?: string[];
  days: { day: number; title: string; items: { time?: string; vertical: string; title: string; note?: string; est_price_usd?: number }[] }[];
};

async function load(code: string) {
  if (!/^[a-f0-9]{6,12}$/.test(code)) return null;
  const { data } = await nef.rpc("get_trip", { p_code: code });
  return data as { title: string; prompt: string; plan: Plan; created_at: string } | null;
}

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const trip = await load((await params).code);
  return trip ? { title: trip.title, robots: { index: false } } : {};
}

export default async function TripPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const locale = await getLocale();
  const trip = await load(code);
  if (!trip) notFound();
  const p = trip.plan;
  return (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <p className="chip mb-3 bg-gold/15"><Sparkles className="size-3.5 text-gold" />NEF Concierge</p>
      <h1 className="display text-5xl">{p.title}</h1>
      <div className="mt-3 flex flex-wrap gap-4 text-sm text-mute">
        {p.travellers && <span>{p.travellers} {locale === "tr" ? "kişi" : "travellers"}</span>}
        {p.estimated_total_usd != null && <span className="font-semibold text-ink">{locale === "tr" ? "Tahmini toplam" : "Estimated total"}: {money(p.estimated_total_usd)}</span>}
      </div>
      <div className="mt-10 space-y-6">
        {p.days.map((day) => (
          <section key={day.day} className="card p-6">
            <h2 className="mb-4 text-lg font-bold"><span className="text-gold">{locale === "tr" ? "Gün" : "Day"} {day.day}</span> · {day.title}</h2>
            <ol className="space-y-3">
              {day.items.map((it, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-ink text-gold"><VIcon v={it.vertical} className="size-4" /></span>
                  <div className="flex-1">
                    <p className="font-semibold">{it.time && <span className="mr-2 text-mute">{it.time}</span>}{it.title}</p>
                    {it.note && <p className="text-sm text-mute">{it.note}</p>}
                  </div>
                  {it.est_price_usd != null && <span className="text-sm font-semibold">{money(it.est_price_usd)}</span>}
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      {p.notes?.length ? <ul className="mt-8 list-disc space-y-1 pl-5 text-sm text-mute">{p.notes.map((n) => <li key={n}>{n}</li>)}</ul> : null}
      <p className="mt-8 text-xs text-mute">{locale === "tr" ? "eSIM dışındaki fiyatlar örnek/tahminidir; rezervasyon anında güncel toplam fiyat gösterilir." : "Prices other than eSIM are samples/estimates; the current total is shown at booking."}</p>
      <Link href="/plan" className="btn-ink mt-6">{locale === "tr" ? "Yeni plan oluştur" : "Create a new plan"}</Link>
    </div>
  );
}
