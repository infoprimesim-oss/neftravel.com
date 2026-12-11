import type { Metadata } from "next";
import { Badge, PageHead, fmtDate } from "@/components/admin/ui";
import { svc } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kararlar ve denetim", robots: { index: false, follow: false } };

type Audit = {
  decisions: { at: string; title: string; rules: string[] | null }[];
  founder_decided: { at: string; agent: string; title: string; status: string }[];
  programs: { slug: string; name: string; status: string; network: string | null; verticals: string[]; updated_at: string | null; notes: string | null }[];
  charter_version: number; charter_approved_at: string;
};

export default async function AuditPage() {
  const a = await svc<Audit>("svc_admin", { p_section: "audit" });
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-5 py-10">
      <PageHead kicker="NEF Admin" title="Kararlar ve denetim">
        <p className="text-xs text-mute">Strateji tüzüğü v{a.charter_version} · onay {fmtDate(a.charter_approved_at)}</p>
      </PageHead>

      <section className="card p-6">
        <h2 className="font-bold">Kurucu kararları ({a.decisions.length})</h2>
        <p className="text-xs text-mute">Her ajan bu kararları her çalışmada okur.</p>
        <ol className="mt-4 space-y-4">
          {a.decisions.map((d, n) => (
            <li key={n} className="border-l-2 border-gold pl-4">
              <p className="text-xs text-mute">{fmtDate(d.at)}</p>
              <p className="font-semibold">{d.title.replace(/^KARAR:\s*/, "")}</p>
              {d.rules?.length ? <ul className="mt-1 list-disc pl-5 text-sm text-mute">{d.rules.map((r, i) => <li key={i}>{r}</li>)}</ul> : null}
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-bold">Onaylanan ve reddedilen işler (son 40)</h2>
          <ul className="mt-3 divide-y divide-black/5 text-sm">
            {a.founder_decided.map((t, n) => (
              <li key={n} className="flex items-start justify-between gap-3 py-2">
                <span><span className="font-semibold">{t.agent}</span> · {t.title}</span>
                <Badge ok={t.status === "approved" ? true : t.status === "rejected" ? false : null}>{t.status === "approved" ? "onay" : t.status === "rejected" ? "ret" : t.status}</Badge>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-6">
          <h2 className="font-bold">Partner programları (son değişiklik sırasıyla)</h2>
          <ul className="mt-3 divide-y divide-black/5 text-sm">
            {a.programs.map((p) => (
              <li key={p.slug} className="py-2">
                <div className="flex items-center justify-between gap-3"><span className="font-semibold">{p.name}</span><Badge ok={p.status === "live" ? true : p.status === "rejected" ? false : null}>{p.status}</Badge></div>
                <p className="text-xs text-mute">{p.network ?? "doğrudan"} · {p.verticals?.join(", ")} · {fmtDate(p.updated_at)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
