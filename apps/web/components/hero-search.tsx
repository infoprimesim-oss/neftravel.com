"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, MapPin, Sparkles } from "lucide-react";
import { VIcon } from "./vicon";

type V = { slug: string; name: string };
type D = { slug: string; city: string; country: string };

export function HeroSearch({ verticals, destinations, labels }: {
  verticals: V[]; destinations: D[];
  labels: { ask: string; askCta: string; where: string; search: string };
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"ai" | "search">("ai");
  const [prompt, setPrompt] = useState("");
  const [vertical, setVertical] = useState("stays");
  const [dest, setDest] = useState("");

  return (
    <div className="glass rounded-[28px] p-2 text-ivory shadow-2xl">
      <div className="flex gap-1 p-1">
        <button onClick={() => setMode("ai")} className={`chip !py-2 !px-4 ${mode === "ai" ? "bg-gold text-ink" : "text-ivory/80 hover:bg-white/10"}`}>
          <Sparkles className="size-3.5" /> AI Concierge
        </button>
        <button onClick={() => setMode("search")} className={`chip !py-2 !px-4 ${mode === "search" ? "bg-gold text-ink" : "text-ivory/80 hover:bg-white/10"}`}>
          {labels.search}
        </button>
      </div>

      {mode === "ai" ? (
        <form
          className="flex flex-col gap-2 rounded-[22px] bg-white p-2 text-ink sm:flex-row"
          onSubmit={(e) => { e.preventDefault(); router.push(`/plan?q=${encodeURIComponent(prompt || labels.ask)}`); }}
        >
          <textarea
            value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={2} placeholder={labels.ask}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); (e.currentTarget.form as HTMLFormElement).requestSubmit(); } }}
            className="min-h-14 flex-1 resize-none rounded-2xl px-4 py-3 text-[15px] outline-none placeholder:text-ink/40"
          />
          <button className="btn-ink shrink-0 self-stretch sm:self-auto">{labels.askCta}<ArrowRight className="size-4" /></button>
        </form>
      ) : (
        <div className="rounded-[22px] bg-white p-3 text-ink">
          <div className="flex gap-1.5 overflow-x-auto pb-2">
            {verticals.map((v) => (
              <button key={v.slug} onClick={() => setVertical(v.slug)}
                className={`chip shrink-0 !py-2 border ${vertical === v.slug ? "border-ink bg-ink text-ivory" : "border-ink/10 text-ink/70 hover:border-ink/30"}`}>
                <VIcon v={v.slug} className="size-3.5" /> {v.name}
              </button>
            ))}
          </div>
          <form className="flex flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); router.push(dest ? `/d/${dest}?v=${vertical}` : `/v/${vertical}`); }}>
            <label className="flex flex-1 items-center gap-2 rounded-2xl border border-ink/10 px-4">
              <MapPin className="size-4 text-gold" />
              <select value={dest} onChange={(e) => setDest(e.target.value)} className="h-12 w-full bg-transparent text-[15px] outline-none">
                <option value="">{labels.where}</option>
                {destinations.map((d) => <option key={d.slug} value={d.slug}>{d.city}, {d.country}</option>)}
              </select>
            </label>
            <button className="btn-ink">{labels.search}<ArrowRight className="size-4" /></button>
          </form>
        </div>
      )}
    </div>
  );
}
