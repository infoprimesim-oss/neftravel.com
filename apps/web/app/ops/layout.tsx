import Link from "next/link";
import type { ReactNode } from "react";

const NAV = [
  { href: "/ops", label: "Genel bakış" },
  { href: "/ops/health", label: "Sistem sağlığı" },
  { href: "/ops/traffic", label: "Trafik ve tıklamalar" },
  { href: "/ops/agents", label: "AI ekibi" },
  { href: "/ops/audit", label: "Kararlar ve denetim" },
];

// Admin shell for the NEF back office (Basic auth via proxy.ts). NEF data only: primeSIM has its own admin.
export default function OpsLayout({ children }: { children: ReactNode }) {
  return (
    <div>
      <nav className="sticky top-0 z-20 border-b border-black/5 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-5 py-2 text-sm">
          <span className="mr-3 shrink-0 text-xs font-bold uppercase tracking-[0.2em] text-gold">NEF Admin</span>
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="shrink-0 rounded-full px-3 py-1.5 font-medium text-ink/80 hover:bg-sand">{n.label}</Link>
          ))}
        </div>
      </nav>
      {children}
    </div>
  );
}
