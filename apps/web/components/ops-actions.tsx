"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Check, LoaderCircle, Play, X } from "lucide-react";

export function RunAgentButton({ slug, label = "Çalıştır" }: { slug: string; label?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <span className="inline-flex items-center gap-2">
      <button disabled={busy} className="chip border border-ink/15 !py-1.5 hover:bg-ink hover:text-ivory disabled:opacity-50"
        onClick={async () => {
          setBusy(true); setMsg(null);
          const r = await fetch("/api/agents/run", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug }) });
          const j = await r.json().catch(() => ({}));
          setBusy(false); setMsg(r.ok ? "✓" : (j.error ?? "hata").slice(0, 80));
          start(() => router.refresh());
        }}>
        {busy ? <LoaderCircle className="size-3.5 animate-spin" /> : <Play className="size-3.5" />}{label}
      </button>
      {msg && <span className="text-xs text-mute">{msg}</span>}
    </span>
  );
}

export function TaskDecision({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const decide = async (decision: "approved" | "rejected") => {
    setBusy(true);
    await fetch("/api/ops/task", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, decision }) });
    setBusy(false); router.refresh();
  };
  return (
    <span className="flex gap-1">
      <button disabled={busy} onClick={() => decide("approved")} className="chip bg-emerald-50 !py-1 text-emerald-700" aria-label="approve"><Check className="size-3.5" />Onayla</button>
      <button disabled={busy} onClick={() => decide("rejected")} className="chip bg-red-50 !py-1 text-red-700" aria-label="reject"><X className="size-3.5" />Reddet</button>
    </span>
  );
}

const STATUSES = ["planned", "applied", "approved", "live", "paused", "rejected"] as const;

export function ProgramForm({ p }: { p: { slug: string; status: string; affiliate_id: string | null; link_template: string | null } }) {
  const router = useRouter();
  const [status, setStatus] = useState(p.status);
  const [aid, setAid] = useState(p.affiliate_id ?? "");
  const [tpl, setTpl] = useState(p.link_template ?? "");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="mt-3 grid gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true); setMsg(null);
        const r = await fetch("/api/ops/program", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug: p.slug, status, affiliate_id: aid, link_template: tpl }) });
        const j = await r.json().catch(() => ({}));
        setBusy(false); setMsg(r.ok ? "Kaydedildi ✓" : (j.error ?? "hata"));
        if (r.ok) router.refresh();
      }}
    >
      <div className="flex gap-2">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-ink/15 bg-white px-2 py-1.5 text-xs">
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <input value={aid} onChange={(e) => setAid(e.target.value)} placeholder="Affiliate / partner ID" className="min-w-0 flex-1 rounded-lg border border-ink/15 px-2 py-1.5 text-xs" />
      </div>
      <input value={tpl} onChange={(e) => setTpl(e.target.value)} placeholder="Panelden alınan link şablonu: https://...{aid}...{city}...{subid}" className="rounded-lg border border-ink/15 px-2 py-1.5 font-mono text-[11px]" />
      <div className="flex items-center gap-2">
        <button disabled={busy} className="chip border border-ink/15 !py-1.5 hover:bg-ink hover:text-ivory disabled:opacity-50">Kaydet</button>
        {msg && <span className="text-xs text-mute">{msg}</span>}
      </div>
    </form>
  );
}

type PendingTask = { id: string; agent_slug: string; title: string; priority: number; requested_by: string; created_at: string; input: { rationale?: string } | null };

/** Founders' approval board: select many, approve or reject in one go. Nothing is approved without a click here. */
export function ApprovalBoard({ tasks }: { tasks: PendingTask[] }) {
  const router = useRouter();
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const groups = tasks.reduce<Record<string, PendingTask[]>>((acc, t) => ((acc[t.agent_slug] ??= []).push(t), acc), {});
  const toggle = (id: string) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const toggleGroup = (ids: string[]) => setSel((s) => { const n = new Set(s); const all = ids.every((i) => n.has(i)); ids.forEach((i) => (all ? n.delete(i) : n.add(i))); return n; });
  const decide = async (decision: "approved" | "rejected") => {
    if (!sel.size) return;
    setBusy(true); setMsg(null);
    const r = await fetch("/api/ops/tasks", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ids: [...sel], decision }) });
    const j = await r.json().catch(() => ({}));
    setBusy(false); setMsg(r.ok ? `${j.updated} görev ${decision === "approved" ? "onaylandı" : "reddedildi"}` : (j.error ?? "hata"));
    setSel(new Set()); router.refresh();
  };
  if (!tasks.length) return <p className="card p-4 text-sm text-mute">Bekleyen onay yok.</p>;
  return (
    <div className="space-y-3">
      <div className="sticky top-16 z-20 flex flex-wrap items-center gap-2 rounded-2xl bg-ivory/95 py-2 backdrop-blur">
        <span className="text-sm font-semibold">{sel.size} seçili</span>
        <button disabled={busy || !sel.size} onClick={() => decide("approved")} className="chip bg-emerald-600 !py-2 text-white disabled:opacity-40"><Check className="size-3.5" />Seçilenleri onayla</button>
        <button disabled={busy || !sel.size} onClick={() => decide("rejected")} className="chip bg-red-600 !py-2 text-white disabled:opacity-40"><X className="size-3.5" />Seçilenleri reddet</button>
        <button onClick={() => setSel(new Set(tasks.map((t) => t.id)))} className="chip border border-ink/15 !py-2">Tümünü seç</button>
        <button onClick={() => setSel(new Set())} className="chip border border-ink/15 !py-2">Temizle</button>
        {msg && <span className="text-xs text-mute">{msg}</span>}
      </div>
      {Object.entries(groups).map(([agent, list]) => (
        <div key={agent} className="card divide-y divide-black/5">
          <button onClick={() => toggleGroup(list.map((t) => t.id))} className="flex w-full items-center justify-between p-3 text-left text-sm font-bold">
            <span>{agent} · {list.length}</span><span className="text-xs font-medium text-sea">grubu seç</span>
          </button>
          {list.map((t) => (
            <label key={t.id} className="flex cursor-pointer items-start gap-3 p-3 hover:bg-sand/40">
              <input type="checkbox" checked={sel.has(t.id)} onChange={() => toggle(t.id)} className="mt-1 size-4 accent-[#1f6f78]" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium"><span className="mr-2 text-xs text-mute">P{t.priority}</span>{t.title}</span>
                {t.input?.rationale && <span className="block text-xs text-mute">{t.input.rationale}</span>}
              </span>
            </label>
          ))}
        </div>
      ))}
    </div>
  );
}

export function RunTaskButton({ id, label = "Şimdi yürüt" }: { id?: string; label?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <span className="inline-flex items-center gap-2">
      <button disabled={busy} className="chip border border-ink/15 !py-1.5 hover:bg-ink hover:text-ivory disabled:opacity-50"
        onClick={async () => {
          setBusy(true); setMsg(null);
          const r = await fetch("/api/agents/task", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(id ? { id } : { limit: 3 }) });
          const j = await r.json().catch(() => ({}));
          setBusy(false);
          setMsg(r.ok ? `${(j.results ?? []).filter((x: { ok: boolean }) => x.ok).length}/${(j.results ?? []).length} tamamlandı` : "hata");
          router.refresh();
        }}>
        {busy ? <LoaderCircle className="size-3.5 animate-spin" /> : <Play className="size-3.5" />}{label}
      </button>
      {msg && <span className="text-xs text-mute">{msg}</span>}
    </span>
  );
}
