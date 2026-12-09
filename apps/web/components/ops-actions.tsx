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
