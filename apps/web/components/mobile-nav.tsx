import Link from "next/link";
import { BadgePercent, Heart, Search, UserRound } from "lucide-react";

/** App-style bottom navigation on phones: Search · Deals · Saved · Account. */
export function MobileNav({ locale }: { locale: "tr" | "en" }) {
  const tr = locale === "tr";
  const items = [
    { href: "/ara", label: tr ? "Ara" : "Search", I: Search },
    { href: "/firsatlar", label: tr ? "Fırsatlar" : "Deals", I: BadgePercent },
    { href: "/hesap#kaydedilenler", label: tr ? "Kaydedilenler" : "Saved", I: Heart },
    { href: "/hesap", label: tr ? "Hesabım" : "Account", I: UserRound },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-black/10 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <ul className="grid grid-cols-4">
        {items.map(({ href, label, I }) => (
          <li key={href}><Link href={href} className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-ink/70"><I className="size-5" />{label}</Link></li>
        ))}
      </ul>
    </nav>
  );
}
