import type { Metadata } from "next";
import { Bot, ShieldCheck } from "lucide-react";
import { VIcon } from "@/components/vicon";
import { getPublicAgents } from "@/lib/data";
import { getLocale, t } from "@/lib/i18n";

export const revalidate = 3600;
export const metadata: Metadata = { title: "AI Ekibimiz" };

const DIVISIONS: Record<string, { tr: string; en: string }> = {
  command: { tr: "Komuta & Strateji", en: "Command & Strategy" },
  customer: { tr: "Müşteri Deneyimi", en: "Customer Experience" },
  growth: { tr: "Büyüme & Partnerlik", en: "Growth & Partnerships" },
  ops: { tr: "Güven & Operasyon", en: "Trust & Operations" },
  vertical: { tr: "Hizmet Dikeyleri (11)", en: "Service Verticals (11)" },
};
const AUTONOMY: Record<string, { tr: string; en: string }> = {
  autonomous: { tr: "Otonom", en: "Autonomous" },
  supervised: { tr: "Gözetimli", en: "Supervised" },
  human_approval: { tr: "İnsan onaylı", en: "Human approval" },
};

export default async function AgentsPage() {
  const locale = await getLocale();
  const d = t[locale];
  const agents = await getPublicAgents();
  return (
    <>
      <section className="bg-ink text-ivory">
        <div className="mx-auto max-w-7xl px-5 py-16">
          <p className="chip mb-5 bg-gold/15 text-gold-2"><Bot className="size-3.5" />NEF AI Workforce</p>
          <h1 className="display max-w-3xl text-5xl md:text-7xl">{d.agentsTitle}</h1>
          <p className="mt-4 max-w-2xl text-lg text-ivory/70">{d.agentsSub}</p>
          <p className="mt-6 flex items-center gap-2 text-sm text-ivory/60"><ShieldCheck className="size-4 text-gold" />
            {locale === "tr" ? "Para, fiyat, yayın ve üçüncü taraf iletişimi içeren her aksiyon insan onayından geçer." : "Every action involving money, pricing, publishing or third parties goes through human approval."}</p>
        </div>
      </section>
      <div className="mx-auto max-w-7xl space-y-14 px-5 py-14">
        {Object.entries(DIVISIONS).map(([key, label]) => {
          const list = agents.filter((a) => a.division === key);
          if (!list.length) return null;
          return (
            <section key={key}>
              <h2 className="display mb-6 text-3xl">{label[locale]}</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((a) => (
                  <article key={a.slug} className="card flex flex-col gap-3 p-5">
                    <div className="flex items-center gap-3">
                      <span className="flex size-10 items-center justify-center rounded-xl bg-ink text-gold">{a.vertical ? <VIcon v={a.vertical} className="size-5" /> : <Bot className="size-5" />}</span>
                      <div>
                        <h3 className="font-bold leading-tight">{a.name.split(" — ")[0]}</h3>
                        <p className="text-xs text-mute">{a.name.split(" — ")[1] ?? a.role}</p>
                      </div>
                    </div>
                    <p className="text-sm text-ink/80">{a.mission}</p>
                    <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
                      <span className="chip bg-sand text-ink/70">{AUTONOMY[a.autonomy]?.[locale] ?? a.autonomy}</span>
                      {a.schedule && <span className="chip bg-sand text-ink/70">{a.schedule}</span>}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
