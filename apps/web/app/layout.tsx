import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SessionBeacon } from "@/components/session-beacon";
import { MobileNav } from "@/components/mobile-nav";
import { getLocale } from "@/lib/i18n";
import { SITE_URL } from "@/lib/env";

const serif = Instrument_Serif({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-serif" });
const sans = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "NEF Travel — Tüm yolculuğun, tek yerde", template: "%s · NEF Travel" },
  description:
    "Uçak, konaklama, transfer, eSIM, araç kiralama, turlar, lounge, fast track, sigorta ve otobüs. AI ile tek sohbette planla, gerçek toplam fiyatı gör.",
  openGraph: { siteName: "NEF Travel", type: "website" },
};
export const viewport: Viewport = { themeColor: "#0b1220" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${serif.variable} ${sans.variable}`}>
      <head>
        {/* Travelpayouts site verification (official affiliate program, project 614177). Remove to disable. */}
        <script async src="https://tpembars.com/NjE0MTc3.js?t=614177" data-cmp-ab="2" />
      </head>
      <body className="min-h-dvh flex flex-col pb-16 md:pb-0">
        <SiteHeader locale={locale} />
        <main className="flex-1">{children}</main>
        <SiteFooter locale={locale} />
        <SessionBeacon locale={locale} />
        <MobileNav locale={locale} />
      </body>
    </html>
  );
}
