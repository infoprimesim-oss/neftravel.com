import type { Metadata } from "next";
import { Activity, Bot, CircleAlert, Handshake, ListChecks, MousePointerClick, Users } from "lucide-react";
import { ApprovalBoard, ProgramForm, RunAgentButton, RunTaskButton } from "@/components/ops-actions";
import { svc } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ops Console", robots: { index: false, follow: false } };

type Run = { id: string; agent_slug: string; trigger: string; status: string; summary: string | null; output: { insights?: { title: string; detail: string; impact: string }[]; actions?: { title: string; owner: string }[]; metrics?: { name: string; value: string }[]; pre?: unknown } | null; input_tokens: number | null; output_tokens: number | null; duration_ms: number | null; error: string | null; created_at: string };
type Overview = {
  agents: { slug: string; name: string; division: string; vertical: string | null; autonomy: string; schedule: string; model: string; status: string; runs_7d: number; last_run: { at: string; status: string; summary: string | null; tokens: number } | null }[];
  tasks: { id: string; agent_slug: string; title: string; status: string; priority: number; requested_by: string; input: { rationale?: string }; created_at: string; finished_at: string | null; result: { summary?: string; deliverable_markdown?: string; founder_action?: string | null; error?: string } | null }[];
  runs: Run[];
  suppliers: { id: string; vertical: string; name: string; model: string; stage: string; priority: number; coverage: string | null; apply_url: string | null }[];
  stats: Record<string, number>;
  kpis: Record<string, number | string>;
  programs: { slug: string; name: string; network: string; verticals: string[]; status: string; affiliate_id: string | null; link_template: string | null; apply_url: string | null; notes: string | null; clicks_7d: number }[];
  clicks_by_day: { day: string; clicks: number }[];
};

const STAGES = ["prospect", "applied", "negotiating", "sandbox", "live", "paused"];
const fmt = (s: string) => new Date(s).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" });

export default async function OpsPage() {
  const [o, rm] = await Promise.all([
    svc<Overview>("svc_ops_overview"),
    svc<{ progress: { phase: number; label: string; kpi_key: string | null; target: number | null; unit: string; source: string; current: number | null }[]; charter_version: number; charter: string }>("svc_roadmap"),
  ]);
  const pending = o.tasks.filter((t) => t.status === "needs_approval");
  const k = o.kpis;
  const queue = o.tasks.filter((t) => t.status === "queued" || t.status === "approved" || t.status === "running");
  const delivered = o.tasks.filter((t) => (t.status === "done" || t.status === "failed") && (t.result?.deliverable_markdown || t.result?.error));
  const brief = o.runs.find((r) => r.agent_slug === "nef-prime" && r.status === "ok");
  const stat = (label: string, v: number | string, I: React.ComponentType<{ className?: string }>) => (
    <div className="card p-4"><I className="size-4 text-gold" /><p className="mt-2 text-2xl font-bold">{v}</p><p className="text-xs text-mute">{label}</p></div>
  );

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-5 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">NEF Ops Console</p>
          <h1 className="display text-5xl">AI Komuta Merkezi</h1>
        </div>
        <RunAgentButton slug="nef-prime" label="Yönetici brifingi üret" />
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-8">
        {stat("Canlı / partner / demo dikey", `${k.verticals_live} / ${k.verticals_partner} / ${k.verticals_demo}`, Bot)}
        {stat("Canlı ürün / örnek ilan", `${k.listings_live} / ${k.listings_demo}`, ListChecks)}
        {stat("Partner programı canlı / başvuruda", `${k.programs_live} / ${k.programs_applied}`, Handshake)}
        {stat("Çıkış tıklaması (7g)", k.outbound_clicks_7d, MousePointerClick)}
        {stat("Arama (7g)", k.searches_7d, Activity)}
        {stat("AI plan (7g / toplam)", `${k.trips_7d} / ${k.trips_total}`, Activity)}
        {stat("Bekleme listesi", k.waitlist_total, Users)}
        {stat("Onay bekleyen", k.open_approvals, CircleAlert)}
      </div>
      <p className="-mt-6 text-xs text-mute">Tüm sayılar tek kaynaktan (private.kpi_now) gelir; ajanlar da aynı tanımları okur. Ajan çalışması (7g): {o.agents.reduce((a, b) => a + Number(b.runs_7d), 0)} · Token (7g): {Intl.NumberFormat("tr-TR", { notation: "compact" }).format(o.stats.tokens_7d)}</p>

      <section className="card p-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">Unicorn yol haritası · Faz 0 · Temel</p>
            <h2 className="text-xl font-bold">Hedeflere göre ilerleme</h2>
          </div>
          <p className="text-xs text-mute">Strateji tüzüğü v{rm.charter_version} · tüm ajanların ana referansı</p>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {rm.progress.filter((p) => p.phase === 0).map((p) => {
            const pct = p.target && p.current != null ? Math.min(100, Math.round((Number(p.current) / Number(p.target)) * 100)) : null;
            return (
              <div key={p.label}>
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-semibold">{p.label}{p.source === "proposed" && <span className="ml-1 text-xs font-normal text-mute">(önerilen hedef)</span>}</span>
                  <span className="text-xs text-mute">{p.current == null ? "ölçüm bekleniyor" : `${Number(p.current).toLocaleString("tr-TR")} / ${p.target == null ? "—" : Number(p.target).toLocaleString("tr-TR")} ${p.unit}`}</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-sand"><div className="h-full rounded-full bg-sea" style={{ width: `${pct ?? 0}%` }} /></div>
              </div>
            );
          })}
        </div>
        <details className="mt-5">
          <summary className="cursor-pointer text-sm font-semibold text-sea">Strateji tüzüğünü göster</summary>
          <pre className="mt-3 max-h-[28rem] overflow-auto whitespace-pre-wrap rounded-xl bg-sand/50 p-4 font-sans text-sm leading-relaxed">{rm.charter}</pre>
        </details>
      </section>

      {brief && (
        <section className="card bg-ink p-6 text-ivory">
          <p className="text-xs font-bold uppercase tracking-widest text-gold">Günlük brifing · NEF Prime · {fmt(brief.created_at)}</p>
          <p className="mt-3 text-lg leading-relaxed">{brief.summary}</p>
          {brief.output?.insights?.length ? (
            <ul className="mt-4 grid gap-3 md:grid-cols-2">
              {brief.output.insights.map((i) => <li key={i.title} className="rounded-xl bg-white/5 p-3 text-sm"><b>{i.title}</b> <span className="text-ivory/50">· {i.impact}</span><br /><span className="text-ivory/70">{i.detail}</span></li>)}
            </ul>
          ) : null}
        </section>
      )}

      <section>
        <h2 className="mb-1 text-xl font-bold">Kurucu onayı bekleyenler ({pending.length})</h2>
        <p className="mb-4 text-sm text-mute">Para, fiyat, yayın, dış iletişim veya başvuru içeren her aksiyon burada bekler. Onaylananlar ajanlar tarafından yürütülür; ajanlar hiçbir şeyi kendileri göndermez, gönderime hazır paket üretir.</p>
        <ApprovalBoard tasks={pending} />
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">İş kuyruğu ({queue.length})</h2>
            <p className="text-sm text-mute">Onaylanmış ve iç (onay gerektirmeyen) işler. Her gün 07:30 cron'u 6 işi yürütür; istediğinizi hemen yürütebilirsiniz.</p>
          </div>
          <RunTaskButton label="Sıradaki 3 işi yürüt" />
        </div>
        <div className="card divide-y divide-black/5">
          {queue.length === 0 && <p className="p-4 text-sm text-mute">Kuyruk boş.</p>}
          {queue.slice(0, 25).map((t) => (
            <div key={t.id} className="flex flex-wrap items-center gap-3 p-3">
              <span className={`chip ${t.status === "approved" ? "bg-emerald-50 text-emerald-700" : t.status === "running" ? "bg-amber-50 text-amber-700" : "bg-sand"}`}>{t.status}</span>
              <span className="min-w-0 flex-1 text-sm"><span className="mr-2 text-xs text-mute">{t.agent_slug} · P{t.priority}</span>{t.title}</span>
              {t.status !== "running" && <RunTaskButton id={t.id} />}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">Teslimatlar ({delivered.length})</h2>
        <div className="space-y-3">
          {delivered.length === 0 && <p className="card p-4 text-sm text-mute">Henüz teslimat yok.</p>}
          {delivered.slice(0, 20).map((t) => (
            <details key={t.id} className="card p-4">
              <summary className="cursor-pointer text-sm">
                <span className={t.status === "done" ? "text-emerald-700" : "text-red-700"}>●</span> <b>{t.agent_slug}</b> · {t.title}
                <p className="mt-1 text-mute">{t.result?.summary ?? t.result?.error}</p>
                {t.result?.founder_action && <p className="mt-1 font-semibold text-amber-700">Kurucu adımı: {t.result.founder_action}</p>}
              </summary>
              {t.result?.deliverable_markdown && <pre className="mt-3 max-h-[32rem] overflow-auto whitespace-pre-wrap rounded-xl bg-sand/50 p-4 font-sans text-sm leading-relaxed">{t.result.deliverable_markdown}</pre>}
            </details>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-1 text-xl font-bold">Resmi partner programları</h2>
        <p className="mb-4 text-sm text-mute">Yalnızca programın verdiği link, widget ve feed kullanılır; içerik kopyalanmaz. Bir program &quot;live&quot; yapıldığında ilgili dikeylerde partner teklifleri otomatik görünür ve dikey rozeti &quot;Partner sitesinde tamamlanır&quot; olur.</p>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {o.programs.map((p) => (
            <div key={p.slug} className="card p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold">{p.name}</p>
                  <p className="text-xs text-mute">{p.network} · {p.verticals.join(", ")}</p>
                </div>
                <span className={`chip ${p.status === "live" ? "bg-emerald-50 text-emerald-700" : p.status === "applied" || p.status === "approved" ? "bg-amber-50 text-amber-700" : "bg-sand text-ink/60"}`}>{p.status}</span>
              </div>
              <p className="mt-2 text-xs text-mute">Tıklama (7g): {p.clicks_7d}{p.notes ? ` · ${p.notes}` : ""}</p>
              {p.apply_url && <a href={p.apply_url} target="_blank" className="text-xs font-semibold text-sea">Program sayfası →</a>}
              <ProgramForm p={p} />
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">AI ekibi</h2>
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-mute"><tr><th className="p-3">Ajan</th><th>Bölüm</th><th>Model</th><th>Takvim</th><th>Son çalışma</th><th></th></tr></thead>
            <tbody className="divide-y divide-black/5">
              {o.agents.map((a) => (
                <tr key={a.slug} className="align-top">
                  <td className="p-3"><b>{a.name}</b><br /><span className="text-xs text-mute">{a.slug} · {a.autonomy}</span></td>
                  <td className="py-3">{a.division}</td>
                  <td className="py-3 text-xs">{a.model.replace("anthropic/", "")}</td>
                  <td className="py-3 text-xs">{a.schedule}</td>
                  <td className="max-w-md py-3 text-xs">
                    {a.last_run ? <><span className={a.last_run.status === "ok" ? "text-emerald-700" : "text-red-700"}>● {fmt(a.last_run.at)}</span><br /><span className="line-clamp-2 text-mute">{a.last_run.summary}</span></> : <span className="text-mute">Henüz çalışmadı</span>}
                  </td>
                  <td className="p-3 text-right"><RunAgentButton slug={a.slug} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">Tedarikçi hattı</h2>
        <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
          {STAGES.map((s) => {
            const list = o.suppliers.filter((x) => x.stage === s);
            return (
              <div key={s} className="rounded-2xl bg-sand/60 p-3">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-mute">{s} · {list.length}</p>
                <div className="space-y-2">
                  {list.map((x) => (
                    <a key={x.id} href={x.apply_url ?? "#"} target="_blank" className="block rounded-xl bg-white p-2.5 text-xs shadow-sm">
                      <b>{x.name}</b><br /><span className="text-mute">{x.vertical} · {x.model} · P{x.priority}</span>
                    </a>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">Son ajan çalışmaları</h2>
        <div className="space-y-3">
          {o.runs.map((r) => (
            <details key={r.id} className="card p-4">
              <summary className="cursor-pointer text-sm">
                <span className={r.status === "ok" ? "text-emerald-700" : "text-red-700"}>●</span> <b>{r.agent_slug}</b> · {fmt(r.created_at)} · {r.trigger} · {((r.input_tokens ?? 0) + (r.output_tokens ?? 0)).toLocaleString()} token · {Math.round((r.duration_ms ?? 0) / 1000)} sn
                <p className="mt-1 text-mute">{r.summary ?? r.error}</p>
              </summary>
              <pre className="mt-3 max-h-96 overflow-auto rounded-xl bg-ink p-4 text-xs text-ivory/80">{JSON.stringify(r.output ?? r.error, null, 2)}</pre>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
