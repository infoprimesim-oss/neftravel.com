"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { SearchBox } from "./search-box";

type V = { slug: string; name: string };
type D = { slug: string; city: string; country: string };

export function HeroSearch({ labels, locale }: {
  verticals?: V[]; destinations?: D[]; locale: "tr" | "en";
  labels: { ask: string; askCta: string; where: string; search: string };
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"ai" | "search">("search");
  const [prompt, setPrompt] = useState("");

  return (
    <div className="glass min-w-0 rounded-[28px] p-1.5 text-ivory shadow-2xl sm:p-2">
      <div className="flex gap-1 p-1">
        <button onClick={() => setMode("search")} className={`chip !py-2 !px-4 ${mode === "search" ? "bg-gold text-ink" : "text-ivory/80 hover:bg-white/10"}`}>
          {labels.search}
        </button>
        <button onClick={() => setMode("ai")} className={`chip !py-2 !px-4 ${mode === "ai" ? "bg-gold text-ink" : "text-ivory/80 hover:bg-white/10"}`}>
          <Sparkles className="size-3.5" /> AI Concierge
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
        <div className="min-w-0"><SearchBox locale={locale} compact={false} /></div>
      )}
    </div>
  );
}
