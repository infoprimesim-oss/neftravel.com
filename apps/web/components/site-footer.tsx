import Link from "next/link";
import { getVerticals } from "@/lib/data";
import { t, type Locale } from "@/lib/i18n";
import { Logo } from "./site-header";

export async function SiteFooter({ locale }: { locale: Locale }) {
  const verts = await getVerticals();
  const d = t[locale];
  return (
    <footer className="bg-ink text-ivory/70">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1.2fr_2fr]">
        <div className="space-y-4">
          <Logo light />
          <p className="max-w-sm text-sm">{d.heroSub}</p>
          <p className="text-xs text-ivory/40">{d.footer}</p>
        </div>
        <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
          <div className="space-y-2">
            {verts.slice(0, 6).map((v) => <Link key={v.slug} href={`/v/${v.slug}`} className="block hover:text-gold">{v.names[locale]}</Link>)}
          </div>
          <div className="space-y-2">
            {verts.slice(6).map((v) => <Link key={v.slug} href={`/v/${v.slug}`} className="block hover:text-gold">{v.names[locale]}</Link>)}
          </div>
          <div className="space-y-2">
            <Link href="/plan" className="block hover:text-gold">{d.nav.plan}</Link>
            <Link href="/agents" className="block hover:text-gold">{d.nav.agents}</Link>
            <Link href="/partners" className="block hover:text-gold">{d.nav.partner}</Link>
            <a href="https://www.theprimesim.com" className="block hover:text-gold">primeSIM</a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-ivory/40">© {new Date().getFullYear()} NEF Travel · neftravel.com</div>
    </footer>
  );
}
