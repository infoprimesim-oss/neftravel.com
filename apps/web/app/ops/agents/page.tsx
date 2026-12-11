import type { Metadata } from "next";
import { PageHead, Stat, ago, fmtDate, num } from "@/components/admin/ui";
import { svc } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "AI ekibi", robots: { index: false, follow: false } };

type Agents = {
  agents: { slug: string; name: string; division: string; model: string; status: string; runs_7d: number; failed_7d: number; tasks_done_7d: number; open_tasks: number; approvals: number; tokens_7d: number; avg_ms: number | null; last_run: string | null }[];
  runs: { at: string; agent: string; trigger: string; status: string; summary: string | null; tokens: number; ms: number | null }[];
};
const TRIG: Record<string, string> = { cron: "günlük", task: "iş", manual: "elle" };

export default async function AgentsPage() {
  const a = await svc<Agents>("svc_admin", { p_section: "agents" });
  const sum = (f: (x: Agents["agents"][number]) => number) => a.agents.reduce((s, x) => s + Number(f(x) ?? 0), 0);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-5 py-10">
      <PageHead kicker="NEF Admin" title="AI ekibi" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Stat label="Ajan" value={a.agents.length} />
        <Stat label="Çalışma (7 gün)" value={num(sum((x) => x.runs_7d))} />
        <Stat label="Hata (7 gün)" value={num(sum((x) => x.failed_7d))} tone={sum((x) => x.failed_7d) ? "bad" : "good"} />
        <Stat label="Teslim edilen iş (7 gün)" value={num(sum((x) => x.tasks_done_7d))} />
        <Stat label="Token (7 gün)" value={Intl.NumberFormat("tr-TR", { notation: "compact" }).format(sum((x) => x.tokens_7d))} />
      </div>

      <section className="card overflow-x-auto p-0">
        <table className="w-full min-w-[56rem] text-sm">
          <thead className="bg-sand/60 text-left text-xs text-mute">
            <tr><th className="p-3">Ajan</th><th className="p-3">Bölüm</th><th className="p-3 text-right">Çalışma 7g</th><th className="p-3 text-right">Hata</th><th className="p-3 text-right">Teslim 7g</th><th className="p-3 text-right">Açık iş</th><th className="p-3 text-right">Onay bekleyen</th><th className="p-3 text-right">Ort. süre</th><th className="p-3">Son çalışma</th></tr>
          </thead>
          <tbody>
            {a.agents.map((x) => (
              <tr key={x.slug} className="border-t border-black/5">
                <td className="p-3"><p className="font-semibold">{x.name}</p><p className="text-xs text-mute">{x.slug} · {x.model}</p></td>
                <td className="p-3 text-mute">{x.division}</td>
                <td className="p-3 text-right tabular-nums">{num(x.runs_7d)}</td>
                <td className={`p-3 text-right tabular-nums ${x.failed_7d ? "font-bold text-red-600" : ""}`}>{num(x.failed_7d)}</td>
                <td className="p-3 text-right tabular-nums">{num(x.tasks_done_7d)}</td>
                <td className="p-3 text-right tabular-nums">{num(x.open_tasks)}</td>
                <td className={`p-3 text-right tabular-nums ${x.approvals ? "text-amber-700" : ""}`}>{num(x.approvals)}</td>
                <td className="p-3 text-right tabular-nums text-mute">{x.avg_ms ? `${Math.round(x.avg_ms / 1000)} sn` : "—"}</td>
                <td className="p-3 text-mute">{ago(x.last_run)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card p-6">
        <h2 className="font-bold">Son 60 çalışma</h2>
        <ul className="mt-3 divide-y divide-black/5 text-sm">
          {a.runs.map((r, n) => (
            <li key={n} className="flex gap-3 py-2">
              <span className={`mt-1.5 size-2 shrink-0 rounded-full ${r.status === "ok" ? "bg-emerald-500" : "bg-red-500"}`} />
              <div className="min-w-0">
                <p><span className="font-semibold">{r.agent}</span> <span className="text-xs text-mute">· {TRIG[r.trigger] ?? r.trigger} · {fmtDate(r.at)} · {num(r.tokens)} token{r.ms ? ` · ${Math.round(r.ms / 1000)} sn` : ""}</span></p>
                <p className="text-xs text-mute">{r.summary}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
