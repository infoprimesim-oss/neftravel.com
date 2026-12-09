import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { ConciergeChat } from "@/components/concierge-chat";
import { getLocale, t } from "@/lib/i18n";

export const metadata: Metadata = { title: "NEF Concierge — AI seyahat planlayıcı" };

export default async function PlanPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const locale = await getLocale();
  const d = t[locale];
  return (
    <div className="mx-auto max-w-3xl px-5 pt-10">
      <div className="mb-8">
        <p className="chip mb-3 bg-gold/15 text-ink"><Sparkles className="size-3.5 text-gold" />AI · 11 {locale === "tr" ? "hizmet" : "services"}</p>
        <h1 className="display text-5xl">{d.planTitle}</h1>
        <p className="mt-2 text-mute">{d.planSub}</p>
        <p className="mt-3 text-xs text-mute">{d.demoNote}</p>
      </div>
      <ConciergeChat locale={locale} initial={q?.slice(0, 1500)} />
    </div>
  );
}
