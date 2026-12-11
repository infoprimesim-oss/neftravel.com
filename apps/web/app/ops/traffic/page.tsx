import type { Metadata } from "next";
import { Bars, DailyColumns, PageHead, Stat, num } from "@/components/admin/ui";
import { svc } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Trafik ve tıklamalar", robots: { index: false, follow: false } };

type Traffic = {
  kpis: Record<string, number>;
  sessions_by_day: { day: string; sessions: number; mobile: number | null; tr: number | null }[];
  clicks_by_day: { day: string; clicks: number }[];
  clicks_by_program: { program: string; name: string; clicks_7d: number; clicks_30d: number }[];
  clicks_by_vertical: Record<string, number>;
  clicks_by_destination: { destination: string; clicks: number }[];
  clicks_by_page: { page: string; clicks: number }[];
  trips_by_day: { day: string; trips: number }[];
};

export default async function TrafficPage() {
  const t = await svc<Traffic>("svc_admin", { p_section: "traffic" });
  const k = t.kpis;
  const s30 = t.sessions_by_day.reduce((a, r) => a + Number(r.sessions), 0);
  const mob = t.sessions_by_day.reduce((a, r) => a + Number(r.mobile ?? 0), 0);
  const ctr = Number(k.sessions_30d) ? (Number(k.outbound_clicks_30d) / Number(k.sessions_30d)) * 100 : 0;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-5 py-10">
      <PageHead kicker="NEF Admin" title="Trafik ve tıklamalar">
        <p className="max-w-md text-xs text-mute">Kişisel veri yok: oturum sayacı çerez, kimlik veya IP tutmaz; tıklamalarda yalnızca program, sayfa ve takip kodu saklanır.</p>
      </PageHead>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Stat label="Oturum (30 gün)" value={num(k.sessions_30d)} />
        <Stat label="Mobil payı" value={s30 ? `%${Math.round((mob / s30) * 100)}` : "—"} />
        <Stat label="Partner tıklaması (30 gün)" value={num(k.outbound_clicks_30d)} />
        <Stat label="Tıklama / oturum" value={`%${ctr.toFixed(1)}`} />
        <Stat label="AI plan (30 gün)" value={num(k.trips_30d)} />
      </div>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="card p-6"><h2 className="font-bold">Günlük oturum (14 gün)</h2><div className="mt-4"><DailyColumns rows={t.sessions_by_day.map((r) => ({ day: r.day, value: Number(r.sessions) }))} /></div></div>
        <div className="card p-6"><h2 className="font-bold">Günlük partner tıklaması (14 gün)</h2><div className="mt-4"><DailyColumns rows={t.clicks_by_day.map((r) => ({ day: r.day, value: Number(r.clicks) }))} /></div></div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-bold">Programlara göre tıklama (30 gün)</h2>
          <p className="text-xs text-mute">Komisyon Travelpayouts panelinde, her tıklamanın takip koduyla izlenir.</p>
          <div className="mt-4"><Bars rows={t.clicks_by_program.map((r) => ({ label: r.name, value: Number(r.clicks_30d), sub: `7g ${r.clicks_7d}` }))} /></div>
        </div>
        <div className="card p-6">
          <h2 className="font-bold">Dikeylere göre tıklama (30 gün)</h2>
          <div className="mt-4"><Bars rows={Object.entries(t.clicks_by_vertical).map(([label, value]) => ({ label, value: Number(value) })).sort((a, b) => b.value - a.value)} /></div>
        </div>
        <div className="card p-6">
          <h2 className="font-bold">Destinasyonlara göre tıklama (ilk 10)</h2>
          <div className="mt-4"><Bars rows={t.clicks_by_destination.map((r) => ({ label: r.destination, value: Number(r.clicks) }))} /></div>
        </div>
        <div className="card p-6">
          <h2 className="font-bold">Tıklamanın geldiği sayfa (ilk 10)</h2>
          <div className="mt-4"><Bars rows={t.clicks_by_page.map((r) => ({ label: r.page, value: Number(r.clicks) }))} /></div>
        </div>
      </section>
    </div>
  );
}
