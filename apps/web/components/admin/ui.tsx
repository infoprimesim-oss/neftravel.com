import type { ReactNode } from "react";

export const fmtDate = (s?: string | null) =>
  s ? new Date(s).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" }) : "—";
export const num = (n: unknown) => Intl.NumberFormat("tr-TR").format(Number(n ?? 0));
export const ago = (s?: string | null) => {
  if (!s) return "hiç";
  const m = Math.round((Date.now() - new Date(s).getTime()) / 60000);
  return m < 60 ? `${m} dk önce` : m < 1440 ? `${Math.round(m / 60)} sa önce` : `${Math.round(m / 1440)} gün önce`;
};

export function PageHead({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">{kicker}</p>
        <h1 className="display text-4xl">{title}</h1>
      </div>
      {children}
    </div>
  );
}

export function Stat({ label, value, tone }: { label: string; value: ReactNode; tone?: "good" | "warn" | "bad" }) {
  const c = tone === "bad" ? "text-red-600" : tone === "warn" ? "text-amber-600" : tone === "good" ? "text-emerald-700" : "";
  return (
    <div className="card p-4">
      <p className={`text-2xl font-bold ${c}`}>{value}</p>
      <p className="text-xs text-mute">{label}</p>
    </div>
  );
}

export function Badge({ ok, children }: { ok: boolean | null; children: ReactNode }) {
  const c = ok === null ? "bg-sand text-ink" : ok ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800";
  return <span className={`chip ${c}`}>{children}</span>;
}

/** Horizontal bar list: label · bar · value. Values are compared against the largest one. */
export function Bars({ rows, unit = "" }: { rows: { label: string; value: number; sub?: string }[]; unit?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (!rows.length) return <p className="text-sm text-mute">Henüz veri yok.</p>;
  return (
    <ul className="space-y-2">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[minmax(0,10rem)_1fr_auto] items-center gap-3 text-sm">
          <span className="truncate" title={r.label}>{r.label}</span>
          <span className="h-2 rounded-full bg-sand"><span className="block h-full rounded-full bg-sea" style={{ width: `${(r.value / max) * 100}%` }} /></span>
          <span className="tabular-nums text-mute">{num(r.value)}{unit}{r.sub ? ` · ${r.sub}` : ""}</span>
        </li>
      ))}
    </ul>
  );
}

/** Daily columns for the last N days (missing days count as 0). */
export function DailyColumns({ rows, days = 14 }: { rows: { day: string; value: number }[]; days?: number }) {
  const map = new Map(rows.map((r) => [r.day.slice(0, 10), r.value]));
  const list = Array.from({ length: days }, (_, i) => {
    const d = new Date(Date.now() - (days - 1 - i) * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });
    return { day: d, value: Number(map.get(d) ?? 0) };
  });
  const max = Math.max(1, ...list.map((r) => r.value));
  return (
    <div>
      <div className="flex h-32 items-end gap-1">
        {list.map((r) => (
          <div key={r.day} className="flex flex-1 flex-col items-center justify-end gap-1" title={`${r.day}: ${r.value}`}>
            <span className="text-[10px] tabular-nums text-mute">{r.value || ""}</span>
            <span className="w-full rounded-t bg-sea" style={{ height: `${Math.max(2, (r.value / max) * 100)}%`, opacity: r.value ? 1 : 0.25 }} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-mute"><span>{list[0].day.slice(5)}</span><span>{list.at(-1)!.day.slice(5)}</span></div>
    </div>
  );
}
