import type { Metadata } from "next";
import { Activity, Bot, CircleAlert, Handshake, ListChecks, Users } from "lucide-react";
import { RunAgentButton, TaskDecision } from "@/components/ops-actions";
import { svc } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ops Console", robots: { index: false, follow: false } };

type Run = { id: string; agent_slug: string; trigger: string; status: string; summary: string | null; output: { insights?: { title: string; detail: string; impact: string }[]; actions?: { title: string; owner: string }[]; metrics?: { name: string; value: string }[]; pre?: unknown } | null; input_tokens: number | null; output_tokens: number | null; duration_ms: number | null; error: string | null; created_at: string };
type Overview = {
  agents: { slug: string; name: string; division: string; vertical: string | null; autonomy: string; schedule: string; model: string; status: string; runs_7d: number; last_run: { at: string; status: string; summary: string | null; tokens: number } | null }[];
  tasks: { id: string; agent_slug: string; title: string; status: string; priority: number; requested_by: string; input: { rationale?: string }; created_at: string }[];
  runs: Run[];
  suppliers: { id: string; vertical: string; name: string; model: string; stage: string; priority: number; coverage: string | null; apply_url: string | null }[];
  stats: Record<string, number>;
};

const STAGES = ["prospect", "applied", "negotiating", "sandbox", "live", "paused"];
const fmt = (s: string) => new Date(s).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" });

export default async function OpsPage() {
  const o = await svc<Overview>("svc_ops_overview");
  const pending = o.tasks.filter((t) => t.status === "needs_approval");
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
        {stat("Ajan", o.agents.length, Bot)}
        {stat("Ajan çalışması (7g)", o.agents.reduce((a, b) => a + Number(b.runs_7d), 0), Activity)}
        {stat("Onay bekleyen", pending.length, CircleAlert)}
        {stat("Canlı tedarikçi", `${o.stats.live_suppliers}/${o.stats.suppliers}`, Handshake)}
        {stat("Canlı ürün", `${o.stats.live_listings}/${o.stats.listings}`, ListChecks)}
        {stat("Bekleme listesi", o.stats.waitlist, Users)}
        {stat("AI plan", o.stats.trips, Activity)}
        {stat("Token (7g)", Intl.NumberFormat("tr-TR", { notation: "compact" }).format(o.stats.tokens_7d), Activity)}
      </div>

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
        <h2 className="mb-4 text-xl font-bold">Onay bekleyen aksiyonlar ({pending.length})</h2>
        <div className="card divide-y divide-black/5">
          {pending.length === 0 && <p className="p-4 text-sm text-mute">Bekleyen onay yok.</p>}
          {pending.map((t) => (
            <div key={t.id} className="flex flex-wrap items-center gap-3 p-4">
              <span className="chip bg-sand">P{t.priority}</span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{t.title}</p>
                <p className="text-xs text-mute">{t.agent_slug} · öneren: {t.requested_by} · {fmt(t.created_at)}{t.input?.rationale ? ` · ${t.input.rationale}` : ""}</p>
              </div>
              <TaskDecision id={t.id} />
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
