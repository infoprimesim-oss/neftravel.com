"use client";
import { useChat } from "@ai-sdk/react";
import { useEffect, useRef, useState } from "react";
import Markdown from "react-markdown";
import { ArrowUp, ExternalLink, LoaderCircle, Share2, Sparkles, Star } from "lucide-react";
import { VIcon } from "./vicon";

type ListingOut = { id: string; vertical: string; title: string; subtitle: string | null; provider: string; price_usd: number | null; price_unit: string | null; rating: number | null; image: string | null; mode?: "live" | "partner" | "demo"; is_demo: boolean; link: string | null };
type SearchOut = { listings: ListingOut[]; partner_links: { partner: string; link: string }[] } | ListingOut[];
type EsimOut = { store_url: string; plans: { name: string; price_usd: number; validity_days: number; unlimited: boolean }[] };
type TripOut = { share_url: string; code: string };

const SUGGEST = {
  tr: ["Mayısta 2 kişi 5 gün Tokyo, merkezi otel ve eSIM", "Ailemle 7 gün Antalya, transfer ve turlar dahil", "Dubai'de 3 günlük lüks hafta sonu, lounge ve fast track", "Bütçe dostu 4 gün Barselona"],
  en: ["5 days in Tokyo for two in May, central hotel and eSIM", "A 7-day family trip to Antalya with transfers and tours", "A 3-day luxury weekend in Dubai with lounge and fast track", "4 budget-friendly days in Barcelona"],
};

export function ConciergeChat({ locale, initial }: { locale: "tr" | "en"; initial?: string }) {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error } = useChat();
  const sent = useRef(false);
  const bottom = useRef<HTMLDivElement>(null);
  const busy = status === "submitted" || status === "streaming";
  const send = (text: string) => { if (text.trim()) sendMessage({ text }, { body: { locale } }); };

  useEffect(() => { if (initial && !sent.current) { sent.current = true; send(initial); } }, [initial]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages]);

  return (
    <div className="flex min-h-[70vh] flex-col">
      <div className="flex-1 space-y-6 pb-36">
        {messages.length === 0 && (
          <div className="grid gap-2 sm:grid-cols-2">
            {SUGGEST[locale].map((s) => (
              <button key={s} onClick={() => send(s)} className="card p-4 text-left text-sm font-medium transition hover:-translate-y-0.5"><Sparkles className="mb-2 size-4 text-gold" />{s}</button>
            ))}
          </div>
        )}
        {messages.map((m) => (
          <div key={m.id} className={m.role === "user" ? "flex justify-end" : ""}>
            {m.role === "user" ? (
              <div className="max-w-[85%] rounded-3xl rounded-br-md bg-ink px-5 py-3 text-ivory">{m.parts.map((p, i) => (p.type === "text" ? <span key={i}>{p.text}</span> : null))}</div>
            ) : (
              <div className="flex gap-3">
                <span className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-gold text-ink"><Sparkles className="size-4" /></span>
                <div className="min-w-0 flex-1 space-y-3">
                  {m.parts.map((p, i) => {
                    if (p.type === "text") return <div key={i} className="prose-chat leading-relaxed"><Markdown>{p.text}</Markdown></div>;
                    if (p.type === "tool-search_listings") {
                      if (p.state !== "output-available") return <ToolPending key={i} label={locale === "tr" ? "Seçenekler aranıyor…" : "Searching options…"} />;
                      const out = p.output as SearchOut;
                      const rows = Array.isArray(out) ? out : out.listings;
                      const partnerLinks = Array.isArray(out) ? [] : out.partner_links;
                      if (!rows?.length && !partnerLinks.length) return null;
                      return (
                        <div key={i} className="space-y-2">
                        {partnerLinks.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {partnerLinks.map((pl) => (
                              <a key={pl.link} href={pl.link} rel="sponsored nofollow" className="chip bg-sea !py-1.5 text-white">{pl.partner} · {locale === "tr" ? "partner sitesinde tamamlanır" : "completes on partner site"} ↗</a>
                            ))}
                          </div>
                        )}
                        <div className="flex gap-3 overflow-x-auto pb-1">
                          {rows.map((r) => (
                            <div key={r.id} className="card w-56 shrink-0 overflow-hidden">
                              {r.image ? <img src={r.image} alt="" className="h-24 w-full object-cover" /> : <div className="flex h-24 items-center justify-center bg-ink"><VIcon v={r.vertical} className="size-8 text-gold" /></div>}
                              <div className="space-y-1 p-3">
                                <p className="line-clamp-2 text-sm font-semibold">{r.title}</p>
                                <div className="flex items-center justify-between text-xs text-mute">
                                  <span>{r.rating != null && <><Star className="inline size-3 fill-gold text-gold" /> {r.rating}</>}</span>
                                  <span className="font-bold text-ink">{r.price_usd != null ? `$${Math.round(Number(r.price_usd))}` : "—"}<span className="font-normal text-mute">/{r.price_unit}</span></span>
                                </div>
                                {r.is_demo ? <span className="chip bg-sand !px-2 !py-0.5 text-[10px] text-ink/60">{locale === "tr" ? "Örnek ilan · rezervasyon yapılamaz" : "Sample · not bookable"}</span>
                                  : r.link && <a href={r.link} rel={r.mode === "partner" ? "sponsored nofollow" : undefined} className="chip bg-emerald-50 !px-2 !py-0.5 text-[10px] text-emerald-700">● {r.mode === "partner" ? (locale === "tr" ? "Partner sitesinde" : "On partner site") : (locale === "tr" ? "Rezerve et" : "Book")}</a>}
                              </div>
                            </div>
                          ))}
                        </div>
                        </div>
                      );
                    }
                    if (p.type === "tool-get_esim_plans") {
                      if (p.state !== "output-available") return <ToolPending key={i} label={locale === "tr" ? "primeSIM eSIM paketleri alınıyor…" : "Fetching primeSIM eSIM plans…"} />;
                      const o = p.output as EsimOut;
                      return (
                        <div key={i} className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3">
                          <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800"><VIcon v="esim" className="size-4" />primeSIM · {locale === "tr" ? "canlı" : "live"}</p>
                          <div className="flex flex-wrap gap-2">
                            {o.plans.map((pl) => (
                              <a key={pl.name} href={o.store_url} className="rounded-xl bg-white px-3 py-2 text-sm shadow-sm"><b>{pl.name}</b> · ${pl.price_usd.toFixed(2)}</a>
                            ))}
                          </div>
                        </div>
                      );
                    }
                    if (p.type === "tool-save_trip") {
                      if (p.state !== "output-available") return <ToolPending key={i} label={locale === "tr" ? "Plan kaydediliyor…" : "Saving your plan…"} />;
                      const o = p.output as TripOut;
                      return (
                        <a key={i} href={`/trip/${o.code}`} className="flex items-center justify-between gap-3 rounded-2xl bg-ink p-4 text-ivory">
                          <span className="flex items-center gap-2 font-semibold"><Share2 className="size-4 text-gold" />{locale === "tr" ? "Planın hazır, paylaşılabilir link" : "Your plan is ready: shareable link"}</span>
                          <ExternalLink className="size-4" />
                        </a>
                      );
                    }
                    return null;
                  })}
                </div>
              </div>
            )}
          </div>
        ))}
        {status === "submitted" && <ToolPending label={locale === "tr" ? "NEF Concierge düşünüyor…" : "NEF Concierge is thinking…"} />}
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{locale === "tr" ? "Bir hata oluştu, lütfen tekrar deneyin." : "Something went wrong, please try again."}</p>}
        <div ref={bottom} />
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(input); setInput(""); }}
        className="fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-ivory via-ivory to-transparent px-5 pb-5 pt-8">
        <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-[26px] border border-ink/10 bg-white p-2 shadow-xl">
          <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={1}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); (e.currentTarget.form as HTMLFormElement).requestSubmit(); } }}
            placeholder={locale === "tr" ? "Yolculuğunu anlat…" : "Describe your trip…"} className="max-h-40 min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 outline-none" />
          <button disabled={busy || !input.trim()} className="flex size-11 items-center justify-center rounded-full bg-ink text-ivory disabled:opacity-30" aria-label="send">
            {busy ? <LoaderCircle className="size-5 animate-spin" /> : <ArrowUp className="size-5" />}
          </button>
        </div>
      </form>
    </div>
  );
}

function ToolPending({ label }: { label: string }) {
  return <p className="flex items-center gap-2 text-sm text-mute"><LoaderCircle className="size-4 animate-spin text-gold" />{label}</p>;
}
