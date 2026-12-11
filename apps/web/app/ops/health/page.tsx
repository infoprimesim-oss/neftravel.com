import type { Metadata } from "next";
import { Badge, PageHead, Stat, ago, fmtDate, num } from "@/components/admin/ui";
import { svc } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sistem sağlığı", robots: { index: false, follow: false } };

type Integ = Record<string, { ok: boolean; checked_at: string; status: any }>;
type Health = {
  kpis: Record<string, number>;
  integrations: Integ;
  crons: Record<string, { last: string; runs_24h: number; failed_24h: number }>;
  task_failures_7d: number; stuck_running: number; kpi_snapshot_last: string | null;
  recent_errors: { at: string; agent: string; trigger: string; error: string }[];
  failed_tasks: { at: string; agent: string; title: string; error: string }[];
};

const hours = (s?: string | null) => (s ? (Date.now() - new Date(s).getTime()) / 36e5 : Infinity);

export default async function HealthPage() {
  const h = await svc<Health>("svc_admin", { p_section: "health" });
  const k = h.kpis;
  const i = h.integrations;

  // Alarm rules: each one says what is wrong and what to do.
  const alerts: { level: "bad" | "warn"; text: string }[] = [];
  if (hours(h.crons.cron?.last) > 26) alerts.push({ level: "bad", text: `Sabah otomasyonu ${ago(h.crons.cron?.last)} çalıştı (beklenen: her gün 04:30 UTC). Vercel cron kayıtlarını kontrol et.` });
  if (hours(h.crons.task?.last) > 26) alerts.push({ level: "warn", text: `İş yürütücü ${ago(h.crons.task?.last)} çalıştı (beklenen: günde 2 kez).` });
  for (const [key, v] of Object.entries(i)) {
    if (key === "duffel" && v.status?.flights?.ok && !v.status?.stays?.ok) alerts.push({ level: "warn", text: "Duffel konaklama (Stays) erişimi kapalı (403). Uçuş testi çalışıyor." });
    else if (!v.ok) alerts.push({ level: "bad", text: `${key} entegrasyon testi başarısız (${fmtDate(v.checked_at)}).` });
    if (hours(v.checked_at) > 26 && key !== "google_search_console") alerts.push({ level: "warn", text: `${key} testi ${ago(v.checked_at)} yapıldı; otomatik test çalışmıyor olabilir.` });
  }
  if (h.stuck_running > 0) alerts.push({ level: "warn", text: `${h.stuck_running} iş 30 dakikadan uzun süredir "çalışıyor" durumunda; bir sonraki çalışmada yeniden kuyruğa alınır.` });
  if (h.task_failures_7d > 0) alerts.push({ level: "warn", text: `Son 7 günde ${h.task_failures_7d} iş hata verdi.` });
  if (Number(k.open_approvals) > 25) alerts.push({ level: "warn", text: `${k.open_approvals} iş kurucu onayı bekliyor; ajan çıktısı yayına dönüşmüyor.` });
  if (Number(k.work_queue) > 120) alerts.push({ level: "warn", text: `İş kuyruğu ${k.work_queue}; günde ~14 iş teslim ediliyor.` });
  // Founder decision 12.12.2026: Travelpayouts unlocks locked brands only above 1,000 monthly visitors.
  if (Number(k.sessions_30d) >= 1000) alerts.push({ level: "warn", text: `Aylık ziyaret ${k.sessions_30d} ile 1.000 eşiğini geçti: Travelpayouts desteğine başvurup kilitli markaları (DiscoverCars, GetYourGuide, Trip.com, Omio) açtır. Ertelenen partner temasları da yeniden değerlendirilebilir.` });
  if (Number(k.demo_share) > 0.5) alerts.push({ level: "warn", text: `Aktif ilanların %${Math.round(Number(k.demo_share) * 100)}'i örnek ilan.` });

  const tp = i.travelpayouts?.status;
  const du = i.duffel?.status;
  const gsc = i.google_search_console?.status;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-5 py-10">
      <PageHead kicker="NEF Admin" title="Sistem sağlığı">
        <p className="text-xs text-mute">Entegrasyon testleri her gün 04:30 ve 13:30 UTC'de otomatik çalışır.</p>
      </PageHead>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Açık alarm" value={alerts.length} tone={alerts.some((a) => a.level === "bad") ? "bad" : alerts.length ? "warn" : "good"} />
        <Stat label="Sabah otomasyonu" value={ago(h.crons.cron?.last)} tone={hours(h.crons.cron?.last) > 26 ? "bad" : "good"} />
        <Stat label="İş yürütücü (24 sa)" value={`${num(h.crons.task?.runs_24h)} iş · ${num(h.crons.task?.failed_24h)} hata`} tone={h.crons.task?.failed_24h ? "warn" : "good"} />
        <Stat label="Ziyaret (30 gün) / Travelpayouts eşiği" value={`${num(k.sessions_30d)} / 1.000`} tone={Number(k.sessions_30d) >= 1000 ? "good" : undefined} />
      </div>

      <section className="card p-6">
        <h2 className="text-lg font-bold">Alarmlar</h2>
        {alerts.length ? (
          <ul className="mt-3 space-y-2 text-sm">
            {alerts.map((a, n) => (
              <li key={n} className={`rounded-lg px-3 py-2 ${a.level === "bad" ? "bg-red-50 text-red-900" : "bg-amber-50 text-amber-900"}`}>{a.text}</li>
            ))}
          </ul>
        ) : <p className="mt-3 text-sm text-emerald-700">Açık alarm yok.</p>}
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="card p-6">
          <div className="flex items-center justify-between"><h2 className="font-bold">Travelpayouts</h2><Badge ok={i.travelpayouts?.ok ?? null}>{i.travelpayouts?.ok ? "çalışıyor" : "sorun"}</Badge></div>
          <p className="mt-1 text-xs text-mute">Son test: {fmtDate(i.travelpayouts?.checked_at)}</p>
          <dl className="mt-3 space-y-1 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-mute">Partner / proje</dt><dd>{tp?.marker} / {tp?.trs}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-mute">Veri API'si</dt><dd>{tp?.data_api?.ok ? "çalışıyor" : "sorun"}</dd></div>
            <div><dt className="text-mute">Örnek fiyat</dt><dd>{tp?.data_api?.query}: {tp?.data_api?.cheapest ?? "—"}</dd></div>
          </dl>
          <p className="mt-3 text-xs font-semibold">Marka erişimi</p>
          <ul className="mt-1 flex flex-wrap gap-1">
            {[...(tp?.partner_links?.brands ?? []), ...(tp?.brand_scan ?? [])]
              .filter((b: any, n: number, all: any[]) => all.findIndex((x) => x.brand === b.brand) === n)
              .map((b: any) => <Badge key={b.brand} ok={b.ok}>{b.brand}</Badge>)}
          </ul>
        </div>
        <div className="card p-6">
          <div className="flex items-center justify-between"><h2 className="font-bold">Duffel</h2><Badge ok={du?.flights?.ok ?? null}>{du?.mode === "test" ? "test modu" : du?.mode ?? "—"}</Badge></div>
          <p className="mt-1 text-xs text-mute">Son test: {fmtDate(i.duffel?.checked_at)}</p>
          <dl className="mt-3 space-y-1 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-mute">Kimlik doğrulama</dt><dd>{du?.auth?.ok ? "çalışıyor" : "sorun"}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-mute">Uçuş araması</dt><dd>{du?.flights?.ok ? `${du.flights.offers} teklif` : "sorun"}</dd></div>
            <div><dt className="text-mute">Rota</dt><dd>{du?.flights?.route}: {du?.flights?.cheapest ?? "—"}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-mute">Konaklama (Stays)</dt><dd>{du?.stays?.ok ? `${du.stays.results} sonuç` : `kapalı (${du?.stays?.status ?? "?"})`}</dd></div>
          </dl>
          <p className="mt-3 text-xs text-mute">Test modundaki fiyatlar satılabilir değildir; sitede gösterilmez.</p>
        </div>
        <div className="card p-6">
          <div className="flex items-center justify-between"><h2 className="font-bold">Google Search Console</h2><Badge ok={i.google_search_console?.ok ?? null}>{i.google_search_console?.ok ? "doğrulandı" : "—"}</Badge></div>
          <p className="mt-1 text-xs text-mute">Son kontrol: {fmtDate(i.google_search_console?.checked_at)}</p>
          <dl className="mt-3 space-y-1 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-mute">Sitemap</dt><dd>{gsc?.sitemap?.status ?? "—"} · {gsc?.sitemap?.discovered ?? "?"} sayfa</dd></div>
            <div><dt className="text-mute">Performans</dt><dd>{gsc?.performance ?? "—"}</dd></div>
          </dl>
          {gsc?.url_inspection_2026_12_11 && (
            <ul className="mt-3 space-y-1 text-xs">
              {Object.entries(gsc.url_inspection_2026_12_11).map(([u, s]) => <li key={u} className="flex justify-between gap-2"><span>{u}</span><span className="text-mute">{String(s)}</span></li>)}
            </ul>
          )}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-bold">Son ajan hataları</h2>
          {h.recent_errors.length ? (
            <ul className="mt-3 space-y-2 text-sm">{h.recent_errors.map((e, n) => <li key={n}><span className="font-semibold">{e.agent}</span> · {fmtDate(e.at)}<p className="text-xs text-mute">{e.error}</p></li>)}</ul>
          ) : <p className="mt-3 text-sm text-emerald-700">Kayıtlı hata yok.</p>}
        </div>
        <div className="card p-6">
          <h2 className="font-bold">Hata veren işler</h2>
          {h.failed_tasks.length ? (
            <ul className="mt-3 space-y-2 text-sm">{h.failed_tasks.map((e, n) => <li key={n}><span className="font-semibold">{e.agent}</span> · {e.title}<p className="text-xs text-mute">{fmtDate(e.at)} · {e.error}</p></li>)}</ul>
          ) : <p className="mt-3 text-sm text-emerald-700">Hata veren iş yok.</p>}
        </div>
      </section>
    </div>
  );
}
