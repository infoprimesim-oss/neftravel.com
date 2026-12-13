import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpDown, ExternalLink, Info, Plane, SlidersHorizontal } from "lucide-react";
import { ListingCard, PartnerOffer } from "@/components/listing-card";
import { SaveButton } from "@/components/save-button";
import { SearchBox } from "@/components/search-box";
import { VIcon } from "@/components/vicon";
import { accountsEnabled } from "@/lib/auth";
import { getDestinations, getListings, getLivePrograms, partnerHref } from "@/lib/data";
import { getLocale } from "@/lib/i18n";
import { getEsimPlans, planLabel } from "@/lib/primesim";
import { aviasalesUrl, searchFares, type Fare } from "@/lib/travelpayouts";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Arama", robots: { index: false, follow: true } };

type SP = Record<string, string | undefined>;
const TRY = (n: number) => new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(n);
const hm = (min?: number) => (min ? `${Math.floor(min / 60)} sa ${min % 60} dk` : "");
const time = (s: string) => s.slice(11, 16);
const day = (s: string, locale: string) => new Date(s).toLocaleDateString(locale === "tr" ? "tr-TR" : "en-GB", { day: "numeric", month: "short", weekday: "short", timeZone: "UTC" });
const nights = (a?: string, b?: string) => (a && b ? Math.max(1, Math.round((Date.parse(b) - Date.parse(a)) / 864e5)) : 1);

function qs(sp: SP, patch: SP) {
  const q = new URLSearchParams();
  Object.entries({ ...sp, ...patch }).forEach(([k, v]) => v && q.set(k, v));
  return `/ara?${q}`;
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const locale = await getLocale();
  const tr = locale === "tr";
  const tab = sp.tab ?? "stays";
  const dests = await getDestinations();
  const ours = dests.find((d: any) => d.iata && d.iata === sp.to) ?? dests.find((d) => d.city.toLowerCase() === (sp.toName ?? "").toLowerCase());
  const cc = (sp.cc || ours?.iso2 || "").toUpperCase();
  const place = sp.toName ?? ours?.city ?? "";
  const saveOn = accountsEnabled();

  const summary = tab === "flights"
    ? `${sp.fromName ?? sp.from} → ${place} · ${sp.d1 ? day(sp.d1, locale) : ""}${sp.d2 ? ` – ${day(sp.d2, locale)}` : tr ? " · tek yön" : " · one way"} · ${sp.adults ?? 1} ${tr ? "yolcu" : "pax"}`
    : tab === "stays"
      ? `${place} · ${sp.d1 ? day(sp.d1, locale) : ""} – ${sp.d2 ? day(sp.d2, locale) : ""} (${nights(sp.d1, sp.d2)} ${tr ? "gece" : "night"}) · ${sp.adults ?? 2} ${tr ? "yetişkin" : "adults"}`
      : place;

  return (
    <div className="pb-24">
      <section className="border-b border-black/5 bg-ink">
        <div className="mx-auto max-w-7xl px-5 py-5">
          <SearchBox locale={locale} initial={sp as Record<string, string>} />
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-6">
        {!sp.to ? (
          <p className="text-mute">{tr ? "Aramaya başlamak için bir varış noktası seçin." : "Pick a destination to start searching."}</p>
        ) : (
          <>
            <h1 className="text-lg font-bold">{summary}</h1>
            {tab === "flights" && <Flights sp={sp} locale={locale} saveOn={saveOn} />}
            {tab === "stays" && <Stays sp={sp} locale={locale} ours={ours?.slug} place={place} />}
            {(tab === "car-rental" || tab === "transfers" || tab === "attractions") && <Partners tab={tab} locale={locale} ours={ours?.slug} place={place} />}
            {(tab === "esim" || tab === "stays" || tab === "flights") && cc && <Esim cc={cc} place={place} locale={locale} compact={tab !== "esim"} />}
          </>
        )}
      </div>
    </div>
  );
}

async function Flights({ sp, locale, saveOn }: { sp: SP; locale: "tr" | "en"; saveOn: boolean }) {
  const tr = locale === "tr";
  if (!sp.from || !sp.to || !sp.d1) return null;
  const direct = sp.direct === "1";
  // Exact date first; if the cache has nothing for that day, fall back to the whole month.
  let r = await searchFares({ origin: sp.from, destination: sp.to, depart: sp.d1, ret: sp.d2, direct });
  let widened = false;
  if (r.ok && !r.fares.length) {
    r = await searchFares({ origin: sp.from, destination: sp.to, depart: sp.d1.slice(0, 7), ret: sp.d2?.slice(0, 7), direct });
    widened = true;
  }
  const sort = sp.sort ?? "price";
  const fares = [...r.fares].sort((a, b) =>
    sort === "time" ? a.departure_at.localeCompare(b.departure_at) : sort === "duration" ? (a.duration ?? 9e9) - (b.duration ?? 9e9) : a.price - b.price,
  );
  const cheapest = r.fares.length ? Math.min(...r.fares.map((f) => f.price)) : 0;
  const fastest = r.fares.length ? Math.min(...r.fares.map((f) => f.duration ?? 9e9)) : 0;

  return (
    <section className="mt-4">
      <div className="flex flex-wrap items-center gap-2 border-y border-black/5 py-3 text-sm">
        <span className="flex items-center gap-1 font-semibold text-sea"><ArrowUpDown className="size-4" />{tr ? "Sırala" : "Sort"}:</span>
        {[["price", tr ? "En ucuz" : "Cheapest"], ["duration", tr ? "En kısa" : "Fastest"], ["time", tr ? "En erken" : "Earliest"]].map(([k, l]) => (
          <Link key={k} href={qs(sp, { sort: k })} className={`chip border ${sort === k ? "border-ink bg-ink text-ivory" : "border-ink/15 bg-white"}`}>{l}</Link>
        ))}
        <span className="ml-2 flex items-center gap-1 font-semibold text-sea"><SlidersHorizontal className="size-4" />{tr ? "Filtre" : "Filter"}:</span>
        <Link href={qs(sp, { direct: direct ? undefined : "1" })} className={`chip border ${direct ? "border-ink bg-ink text-ivory" : "border-ink/15 bg-white"}`}>{tr ? "Aktarmasız" : "Direct only"}</Link>
        <span className="ml-auto text-xs text-mute">{fares.length} {tr ? "sonuç" : "results"}</span>
      </div>

      <p className="mt-3 flex items-start gap-2 rounded-xl bg-sand/60 p-3 text-xs text-ink/70">
        <Info className="mt-0.5 size-4 shrink-0" />
        {tr
          ? `Fiyatlar Aviasales'te son günlerde yapılan gerçek aramalardan gelir; koltuk ve güncel fiyat partner sitesinde doğrulanır. Rezervasyon partner sitesinde tamamlanır.${widened ? " Seçtiğiniz gün için kayıt olmadığından aynı aydaki diğer günler gösteriliyor." : ""}`
          : `Prices come from real Aviasales searches in recent days; seats and the current price are confirmed on the partner site, where booking is completed.${widened ? " No fares were recorded for your exact day, so other days that month are shown." : ""}`}
      </p>

      {!r.ok && <p className="mt-4 text-sm text-red-600">{tr ? "Uçuş verisine şu an ulaşılamıyor. Biraz sonra tekrar deneyin." : "Flight data is unavailable right now. Please try again shortly."}</p>}
      {r.ok && !fares.length && (
        <div className="card mt-4 p-6 text-sm">
          <p>{tr ? "Bu rota için kayıtlı fiyat bulunamadı." : "No recorded fares for this route."}</p>
          <a href={`/api/out?p=tp-aviasales&v=flights&u=${encodeURIComponent(`https://www.aviasales.com/search/${sp.from}${sp.d1.slice(8, 10)}${sp.d1.slice(5, 7)}${sp.to}1`)}`} rel="sponsored nofollow" className="btn-gold mt-3 inline-flex">{tr ? "Aviasales'te canlı ara" : "Search live on Aviasales"}<ExternalLink className="size-4" /></a>
        </div>
      )}

      <ul className="mt-4 space-y-3">
        {fares.map((f: Fare, i) => (
          <li key={`${f.airline}-${f.flight_number}-${f.departure_at}-${i}`} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3 sm:w-40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`https://pics.avs.io/al_square/64/64/${f.airline}.png`} alt={f.airline} className="size-10 rounded-lg border border-black/5 bg-white" loading="lazy" />
              <div className="text-xs text-mute"><p className="font-bold text-ink">{f.airline} {f.flight_number}</p>{day(f.departure_at, locale)}</div>
            </div>
            <div className="flex flex-1 items-center gap-3">
              <div className="text-center"><p className="text-lg font-bold">{time(f.departure_at)}</p><p className="text-xs text-mute">{f.origin_airport}</p></div>
              <div className="flex flex-1 flex-col items-center text-xs text-mute">
                <span>{hm(f.duration_to ?? f.duration)}</span>
                <span className="my-1 h-px w-full bg-ink/15" />
                <span className={f.transfers ? "text-amber-700" : "text-emerald-700"}>{f.transfers ? `${f.transfers} ${tr ? "aktarma" : "stop"}` : tr ? "Aktarmasız" : "Direct"}</span>
              </div>
              <div className="text-center"><p className="text-lg font-bold"><Plane className="inline size-4 rotate-45 text-ink/40" /></p><p className="text-xs text-mute">{f.destination_airport}</p></div>
            </div>
            {f.return_at && (
              <p className="-mt-2 text-xs text-mute sm:mt-0 sm:w-36">
                {tr ? "Dönüş" : "Return"}: <span className="font-semibold text-ink">{day(f.return_at, locale)} {time(f.return_at)}</span>
                {" · "}{f.return_transfers ? `${f.return_transfers} ${tr ? "aktarma" : "stop"}` : tr ? "aktarmasız" : "direct"}{f.duration_back ? ` · ${hm(f.duration_back)}` : ""}
              </p>
            )}
            <div className="flex items-center justify-between gap-3 sm:w-64 sm:justify-end">
              <div className="text-right">
                <div className="flex flex-wrap justify-end gap-1">
                  {f.price === cheapest && <span className="chip bg-emerald-50 text-emerald-700">{tr ? "En ucuz" : "Cheapest"}</span>}
                  {f.duration === fastest && fastest < 9e9 && <span className="chip bg-sky-50 text-sky-700">{tr ? "En kısa" : "Fastest"}</span>}
                </div>
                <p className="text-2xl font-bold">{TRY(f.price)}</p>
                <p className="text-[11px] text-mute">{f.return_at ? (tr ? "gidiş-dönüş, kişi başı" : "return, per person") : tr ? "tek yön, kişi başı" : "one way, per person"}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <SaveButton enabled={saveOn} locale={locale} item={{ kind: "flight", ref: `${f.origin_airport}-${f.destination_airport}-${f.departure_at}-${f.airline}${f.flight_number}`, title: `${f.origin_airport} → ${f.destination_airport} · ${f.airline} ${f.flight_number}`, subtitle: `${day(f.departure_at, locale)} · ${TRY(f.price)}`, url: aviasalesUrl(f.link) }} />
                <a href={`/api/out?p=tp-aviasales&v=flights&u=${encodeURIComponent(aviasalesUrl(f.link))}`} rel="sponsored nofollow" className="btn-gold !px-4 !py-2 whitespace-nowrap">{tr ? "Seç" : "Select"}<ExternalLink className="size-3.5" /></a>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {fares.length > 0 && <p className="mt-3 text-xs text-mute">{tr ? "Partner sitesinde tamamlanır · Aviasales (Travelpayouts)" : "Completed on the partner site · Aviasales (Travelpayouts)"}</p>}
    </section>
  );
}

async function Stays({ sp, locale, ours, place }: { sp: SP; locale: "tr" | "en"; ours?: string; place: string }) {
  const tr = locale === "tr";
  const listings = ours ? await getListings({ vertical: "stays", destination: ours, limit: 12 }) : [];
  return (
    <section className="mt-4">
      <div className="flex items-start gap-3 rounded-xl border border-gold/40 bg-gold/10 p-4 text-sm">
        <Info className="mt-0.5 size-5 shrink-0 text-gold" />
        <div>
          <p className="font-semibold">{tr ? `${place} için gerçek otel fiyatları yakında` : `Real hotel prices for ${place} are coming`}</p>
          <p className="mt-1 text-ink/70">{tr
            ? "Konaklama tedarikimiz (Duffel Stays) erişim onayı bekliyor. Onay gelince bu sayfada canlı fiyat, puan, vergi ve ücret dahil toplam tutar listelenecek. Aşağıdakiler örnek ilandır ve rezerve edilemez."
            : "Our stays supply (Duffel Stays) is awaiting access approval. Once approved, this page will list live prices, ratings and totals including taxes and fees. The listings below are samples and cannot be booked."}</p>
        </div>
      </div>
      {listings.length > 0 && <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{listings.map((l) => <ListingCard key={l.id} l={l} locale={locale} />)}</div>}
      {sp.business === "1" && <p className="mt-3 text-xs text-mute">{tr ? "İş seyahati tercihiniz kaydedildi; fatura ve iptal esnekliği filtreleri canlı tedarikle gelecek." : "Business trip noted; invoice and flexible-cancellation filters arrive with live supply."}</p>}
    </section>
  );
}

async function Partners({ tab, locale, ours, place }: { tab: string; locale: "tr" | "en"; ours?: string; place: string }) {
  const tr = locale === "tr";
  const programs = (await getLivePrograms()).filter((p) => p.verticals.includes(tab));
  return (
    <section className="mt-4">
      <p className="text-sm text-mute">{tr ? `${place} için resmi partnerlerimiz. Fiyat ve rezervasyon partner sitesinde tamamlanır.` : `Our official partners for ${place}. Price and booking are completed on the partner site.`}</p>
      {programs.length ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">{programs.map((p) => <PartnerOffer key={p.slug} name={p.name} href={partnerHref(p.slug, tab, ours)} city={place} vertical={tab} locale={locale} />)}</div>
      ) : (
        <p className="mt-4 text-sm">{tr ? "Bu hizmet için partner bağlantısı yakında." : "Partner links for this service are coming."}</p>
      )}
    </section>
  );
}

async function Esim({ cc, place, locale, compact }: { cc: string; place: string; locale: "tr" | "en"; compact: boolean }) {
  const tr = locale === "tr";
  const r = await getEsimPlans(cc, compact ? 3 : 12).catch(() => null);
  if (!r?.plans.length) return null;
  return (
    <section className={compact ? "mt-8" : "mt-4"}>
      <h2 className="flex items-center gap-2 font-bold"><VIcon v="esim" className="size-5 text-gold" />{tr ? `${place} için eSIM · iner inmez online` : `eSIM for ${place} · online on landing`}<span className="chip bg-emerald-50 text-emerald-700">● primeSIM</span></h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {r.plans.map((p) => (
          <a key={p.id} href={r.storeUrl} className="card flex items-center justify-between gap-3 p-4 transition hover:-translate-y-0.5">
            <span className="text-sm font-semibold">{planLabel(p, locale)}</span>
            <span className="text-lg font-bold">${Number(p.retail_price_usd).toFixed(2)}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
