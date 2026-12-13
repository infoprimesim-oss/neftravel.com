"use client";
import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { browserAuth } from "@/lib/auth";

type Item = { kind: "flight" | "stay" | "destination" | "partner" | "esim" | "deal"; ref: string; title: string; subtitle?: string; url?: string };

/** Saves an item to the signed-in user's list (RLS: own rows only). Signed-out users go to sign-in. */
export function SaveButton({ item, enabled, locale }: { item: Item; enabled: boolean; locale: "tr" | "en" }) {
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    const sb = browserAuth();
    sb.from("saved_items").select("id").eq("kind", item.kind).eq("ref", item.ref).maybeSingle().then(({ data }) => setSaved(!!data));
  }, [enabled, item.kind, item.ref]);
  if (!enabled) return null;
  const toggle = async () => {
    const sb = browserAuth();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) { location.href = `/giris?next=${encodeURIComponent(location.pathname + location.search)}`; return; }
    setBusy(true);
    if (saved) await sb.from("saved_items").delete().eq("kind", item.kind).eq("ref", item.ref);
    else await sb.from("saved_items").insert({ user_id: user.id, ...item });
    setSaved(!saved);
    setBusy(false);
  };
  return (
    <button type="button" onClick={toggle} disabled={busy} aria-pressed={saved} aria-label={locale === "tr" ? (saved ? "Kaydedildi" : "Kaydet") : saved ? "Saved" : "Save"}
      className="flex size-9 items-center justify-center rounded-full border border-ink/10 bg-white text-ink/60 hover:text-red-500">
      <Heart className={`size-4 ${saved ? "fill-red-500 text-red-500" : ""}`} />
    </button>
  );
}
