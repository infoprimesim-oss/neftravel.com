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
