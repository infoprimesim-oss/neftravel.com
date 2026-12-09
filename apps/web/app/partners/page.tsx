import type { Metadata } from "next";
import { Building2, Globe, Handshake } from "lucide-react";
import { WaitlistForm } from "@/components/waitlist-form";
import { getLocale } from "@/lib/i18n";

export const metadata: Metadata = { title: "Partner Ol" };

export default async function PartnersPage() {
  const locale = await getLocale();
  const tr = locale === "tr";
  const blocks = [
    { I: Building2, t: tr ? "Tedarikçiler" : "Suppliers", b: tr ? "Otel, transfer, tur, lounge ve fast track sağlayıcıları: global talebe tek API ile ulaşın." : "Hotels, transfers, tours, lounges and fast track providers: reach global demand through one API." },
    { I: Handshake, t: tr ? "Affiliate & içerik üreticileri" : "Affiliates & creators", b: tr ? "Seyahat planlarını paylaşın, tüm dikeylerde komisyon kazanın." : "Share trip plans and earn commission across every vertical." },
    { I: Globe, t: tr ? "Kurumsal & B2B" : "Corporate & B2B", b: tr ? "Kurumsal seyahat, white-label ve API erişimi." : "Corporate travel, white-label and API access." },
  ];
  return (
    <div className="mx-auto max-w-5xl px-5 py-16">
      <h1 className="display text-5xl md:text-6xl">{tr ? "NEF ile büyüyün" : "Grow with NEF"}</h1>
      <p className="mt-3 max-w-2xl text-lg text-mute">{tr ? "Dünyanın en kapsamlı seyahat pazaryerine partner olarak katılın." : "Join the world's most complete travel marketplace as a partner."}</p>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {blocks.map(({ I, t, b }) => (
          <div key={t} className="card p-6"><I className="size-6 text-gold" /><h2 className="mt-4 font-bold">{t}</h2><p className="mt-1 text-sm text-mute">{b}</p></div>
        ))}
      </div>
      <div className="mt-12 rounded-[28px] bg-ink p-10 text-ivory">
        <h2 className="display text-3xl">{tr ? "Partner ekibimiz size ulaşsın" : "Have our partner team contact you"}</h2>
        <p className="mb-6 mt-2 text-ivory/70">{tr ? "İş e-postanızı bırakın." : "Leave your business email."}</p>
        <WaitlistForm locale={locale} source="partners" labels={{ email: tr ? "İş e-postası" : "Business email", join: tr ? "Gönder" : "Send", joined: tr ? "Teşekkürler, en kısa sürede dönüş yapacağız." : "Thanks, we'll be in touch shortly." }} />
      </div>
    </div>
  );
}
