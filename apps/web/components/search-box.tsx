"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, BedDouble, CalendarDays, Car, Landmark, MapPin, Plane, Search, Signal, Users, CarTaxiFront } from "lucide-react";

export type Tab = "stays" | "flights" | "car-rental" | "transfers" | "attractions" | "esim";
export type Place = { code: string; name: string; city?: string; country?: string; cc?: string; type?: string };

const TABS: { id: Tab; tr: string; en: string; I: typeof Plane }[] = [
  { id: "stays", tr: "Konaklama", en: "Stays", I: BedDouble },
  { id: "flights", tr: "Uçuşlar", en: "Flights", I: Plane },
  { id: "car-rental", tr: "Araç kiralama", en: "Car rental", I: Car },
  { id: "transfers", tr: "Transfer", en: "Transfers", I: CarTaxiFront },
  { id: "attractions", tr: "Turlar ve aktiviteler", en: "Tours & activities", I: Landmark },
  { id: "esim", tr: "eSIM", en: "eSIM", I: Signal },
];

const iso = (offsetDays: number) => new Date(Date.now() + offsetDays * 864e5).toISOString().slice(0, 10);

function PlaceInput({ label, value, onChange, icon, locale }: { label: string; value: Place | null; onChange: (p: Place | null) => void; icon: React.ReactNode; locale: "tr" | "en" }) {
  const [q, setQ] = useState(value ? value.name : "");
  const [items, setItems] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => setQ(value ? value.name : ""), [value]);
  const search = (text: string) => {
    setQ(text);
    onChange(null);
    clearTimeout(timer.current);
    if (text.trim().length < 2) return setItems([]);
    timer.current = setTimeout(async () => {
      const r = await fetch(`/api/places?q=${encodeURIComponent(text)}&l=${locale}`).then((x) => x.json()).catch(() => []);
      setItems(r);
      setOpen(true);
    }, 220);
  };
  return (
    <div className="relative min-w-0 flex-1">
      <label className="flex h-full items-center gap-3 rounded-xl bg-white px-4 py-2.5">
        <span className="text-ink/50">{icon}</span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-xs text-ink/55">{label}</span>
          <input value={q} onChange={(e) => search(e.target.value)} onFocus={() => items.length && setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
            placeholder={locale === "tr" ? "Şehir veya havalimanı" : "City or airport"} className="w-full bg-transparent text-[16px] font-medium outline-none placeholder:text-ink/35" />
        </span>
      </label>
      {open && items.length > 0 && (
        <ul className="absolute left-0 right-0 top-full z-30 mt-1 overflow-hidden rounded-xl border border-ink/10 bg-white text-ink shadow-xl">
          {items.map((p) => (
            <li key={`${p.type}-${p.code}`}>
              <button type="button" onMouseDown={() => { onChange(p); setQ(p.name); setOpen(false); }} className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-sand">
                {p.type === "airport" ? <Plane className="size-4 text-ink/40" /> : <MapPin className="size-4 text-ink/40" />}
                <span className="min-w-0 flex-1"><span className="block truncate font-medium">{p.name}</span><span className="block truncate text-xs text-ink/55">{p.type === "airport" ? `${p.city}, ` : ""}{p.country}</span></span>
                <span className="text-xs font-bold text-ink/45">{p.code}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Field({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <label className="flex min-w-0 flex-1 items-center gap-3 rounded-xl bg-white px-4 py-2.5">
      <span className="text-ink/50">{icon}</span>
      <span className="flex min-w-0 flex-1 flex-col"><span className="text-xs text-ink/55">{label}</span>{children}</span>
    </label>
  );
}

export function SearchBox({ locale, initial, compact = false }: { locale: "tr" | "en"; initial?: Partial<Record<string, string>>; compact?: boolean }) {
  const router = useRouter();
  const tr = locale === "tr";
  const [tab, setTab] = useState<Tab>((initial?.tab as Tab) ?? "stays");
  const fromInit = initial?.from ? { code: initial.from, name: initial.fromName ?? initial.from } : { code: "IST", name: tr ? "İstanbul" : "Istanbul" };
  const toInit = initial?.to ? { code: initial.to, name: initial.toName ?? initial.to, cc: initial.cc } : null;
  const [from, setFrom] = useState<Place | null>(fromInit);
  const [to, setTo] = useState<Place | null>(toInit);
  const [d1, setD1] = useState(initial?.d1 ?? iso(14));
  const [d2, setD2] = useState(initial?.d2 ?? iso(16));
  const [oneWay, setOneWay] = useState(initial?.oneway === "1");
  const [adults, setAdults] = useState(Number(initial?.adults ?? 2));
  const [children, setChildren] = useState(Number(initial?.children ?? 0));
  const [rooms, setRooms] = useState(Number(initial?.rooms ?? 1));
  const [business, setBusiness] = useState(initial?.business === "1");
  const [err, setErr] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!to) return setErr(tr ? "Listeden bir varış noktası seçin." : "Pick a destination from the list.");
    if (tab === "flights" && !from) return setErr(tr ? "Listeden bir kalkış noktası seçin." : "Pick a departure from the list.");
    const q = new URLSearchParams({ tab, to: to.code, toName: to.name, cc: to.cc ?? "", d1, adults: String(adults) });
    if (tab === "flights") { q.set("from", from!.code); q.set("fromName", from!.name); if (!oneWay) q.set("d2", d2); else q.set("oneway", "1"); }
    if (tab === "stays" || tab === "car-rental") q.set("d2", d2);
    if (tab === "stays") { q.set("children", String(children)); q.set("rooms", String(rooms)); if (business) q.set("business", "1"); }
    router.push(`/ara?${q}`);
  };

  const dated = tab === "stays" || tab === "flights" || tab === "car-rental";
  const d1Label = tab === "stays" ? (tr ? "Giriş" : "Check-in") : tab === "flights" ? (tr ? "Gidiş" : "Depart") : tr ? "Alış" : "Pick-up";
  const d2Label = tab === "stays" ? (tr ? "Çıkış" : "Check-out") : tab === "flights" ? (tr ? "Dönüş" : "Return") : tr ? "İade" : "Drop-off";

  return (
    <div className={`min-w-0 ${compact ? "" : "rounded-[22px] bg-white/10 p-1.5 backdrop-blur sm:p-2"}`}>
      <div className="flex gap-1.5 overflow-x-auto pb-2">
        {TABS.map(({ id, tr: a, en, I }) => (
          <button key={id} type="button" onClick={() => { setTab(id); setErr(""); }}
            className={`chip shrink-0 border !px-4 !py-2 ${tab === id ? "border-gold bg-gold text-ink" : compact ? "border-ink/10 bg-white text-ink/75" : "border-white/25 text-ivory/90 hover:bg-white/10"}`}>
            <I className="size-4" />{tr ? a : en}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="min-w-0 rounded-2xl bg-gold p-1 text-ink">
        <div className="grid grid-cols-1 gap-1 md:flex">
          {tab === "flights" && (
            <>
              <PlaceInput label={tr ? "Nereden" : "From"} value={from} onChange={setFrom} icon={<Plane className="size-5" />} locale={locale} />
              <button type="button" aria-label={tr ? "Yer değiştir" : "Swap"} onClick={() => { const a = from; setFrom(to); setTo(a); }} className="hidden items-center justify-center rounded-xl bg-white px-2 text-ink/50 md:flex"><ArrowLeftRight className="size-4" /></button>
            </>
          )}
          <PlaceInput label={tab === "flights" ? (tr ? "Nereye" : "To") : tr ? "Varış noktası" : "Destination"} value={to} onChange={(p) => { setTo(p); setErr(""); }} icon={tab === "stays" ? <BedDouble className="size-5" /> : <MapPin className="size-5" />} locale={locale} />
          {dated && (
            <Field label={d1Label} icon={<CalendarDays className="size-5" />}>
              <input type="date" value={d1} min={iso(0)} onChange={(e) => { setD1(e.target.value); if (e.target.value >= d2) setD2(new Date(Date.parse(e.target.value) + 2 * 864e5).toISOString().slice(0, 10)); }} className="w-full min-w-0 bg-transparent text-[16px] font-medium outline-none" />
            </Field>
          )}
          {dated && !(tab === "flights" && oneWay) && (
            <Field label={d2Label} icon={<CalendarDays className="size-5" />}>
              <input type="date" value={d2} min={d1} onChange={(e) => setD2(e.target.value)} className="w-full min-w-0 bg-transparent text-[16px] font-medium outline-none" />
            </Field>
          )}
          {(tab === "stays" || tab === "flights") && (
            <Field label={tab === "stays" ? (tr ? "Konuk ve oda" : "Guests and rooms") : tr ? "Yolcu" : "Passengers"} icon={<Users className="size-5" />}>
              <span className="flex flex-wrap items-center gap-x-2 text-[15px] font-medium">
                <select value={adults} onChange={(e) => setAdults(Number(e.target.value))} className="bg-transparent outline-none">{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n} {tr ? "yetişkin" : "adult"}</option>)}</select>
                {tab === "stays" && <>
                  <span className="text-ink/30">·</span>
                  <select value={children} onChange={(e) => setChildren(Number(e.target.value))} className="bg-transparent outline-none">{[0, 1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} {tr ? "çocuk" : "children"}</option>)}</select>
                  <span className="text-ink/30">·</span>
                  <select value={rooms} onChange={(e) => setRooms(Number(e.target.value))} className="bg-transparent outline-none">{[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} {tr ? "oda" : "room"}</option>)}</select>
                </>}
              </span>
            </Field>
          )}
          <button className="flex items-center justify-center gap-2 rounded-xl bg-ink px-6 py-3.5 text-[16px] font-bold text-ivory hover:bg-ink/90"><Search className="size-5" />{tr ? "Ara" : "Search"}</button>
        </div>
      </form>
      <div className={`mt-2 flex flex-wrap items-center gap-4 text-sm ${compact ? "text-ink/70" : "text-ivory/85"}`}>
        {tab === "flights" && <label className="flex items-center gap-2"><input type="checkbox" checked={oneWay} onChange={(e) => setOneWay(e.target.checked)} className="size-4 accent-[var(--color-gold)]" />{tr ? "Tek yön" : "One way"}</label>}
        {tab === "stays" && <label className="flex items-center gap-2"><input type="checkbox" checked={business} onChange={(e) => setBusiness(e.target.checked)} className="size-4" />{tr ? "İş için seyahat ediyorum" : "I'm travelling for work"}</label>}
        {err && <span className="font-semibold text-red-500">{err}</span>}
      </div>
    </div>
  );
}
