import Link from "next/link";
import { Sparkles, UserRound } from "lucide-react";
import { t, type Locale } from "@/lib/i18n";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`flex items-baseline gap-1.5 ${light ? "text-ivory" : "text-ink"}`}>
      <span className="display text-3xl leading-none">nef</span>
      <span className="text-[10px] font-bold tracking-[0.3em] text-gold">TRAVEL</span>
    </span>
  );
}

export function SiteHeader({ locale }: { locale: Locale }) {
  const d = t[locale];
  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-ivory/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-5">
        <Link href="/" aria-label="NEF Travel"><Logo /></Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-ink/75 md:flex">
          <Link href="/ara" className="hover:text-ink">{locale === "tr" ? "Ara" : "Search"}</Link>
          <Link href="/firsatlar" className="hover:text-ink">{locale === "tr" ? "Fırsatlar" : "Deals"}</Link>
          <Link href="/#destinations" className="hover:text-ink">{d.nav.destinations}</Link>
          <Link href="/v/stays" className="hover:text-ink">{d.nav.explore}</Link>
          <Link href="/agents" className="hover:text-ink">{d.nav.agents}</Link>
          <Link href="/partners" className="hover:text-ink">{d.nav.partner}</Link>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <div className="flex rounded-full border border-ink/10 p-0.5 text-xs font-bold">
            {(["tr", "en"] as const).map((l) => (
              <a key={l} href={`/api/lang?l=${l}`} className={`rounded-full px-2.5 py-1 ${l === locale ? "bg-ink text-ivory" : "text-ink/60"}`}>{l.toUpperCase()}</a>
            ))}
          </div>
          <Link href="/plan" className="btn-ink !py-2"><Sparkles className="size-4 text-gold" /><span className="hidden sm:inline">{d.nav.plan}</span></Link>
          <Link href="/hesap" aria-label={locale === "tr" ? "Hesabım" : "My account"} className="flex size-9 items-center justify-center rounded-full border border-ink/15 text-ink/80 hover:bg-sand"><UserRound className="size-4" /></Link>
        </div>
      </div>
    </header>
  );
}
