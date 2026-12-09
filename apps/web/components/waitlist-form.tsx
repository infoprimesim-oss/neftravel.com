"use client";
import { useState } from "react";
import { Check } from "lucide-react";

export function WaitlistForm({ locale, labels, source = "web" }: { locale: string; labels: { email: string; join: string; joined: string }; source?: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  if (state === "done") return <p className="flex items-center gap-2 font-semibold text-gold"><Check className="size-5" />{labels.joined}</p>;
  return (
    <form
      className="flex w-full max-w-md flex-col gap-2 sm:flex-row"
      onSubmit={async (e) => {
        e.preventDefault();
        setState("busy");
        const r = await fetch("/api/waitlist", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, locale, source }) });
        setState(r.ok ? "done" : "error");
      }}
    >
      <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={labels.email}
        className={`h-12 flex-1 rounded-full border bg-white/95 px-5 text-ink outline-none ${state === "error" ? "border-red-400" : "border-transparent"}`} />
      <button disabled={state === "busy"} className="btn-gold h-12">{labels.join}</button>
    </form>
  );
}
