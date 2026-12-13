"use client";
import { useState } from "react";
import { Mail } from "lucide-react";
import { browserAuth } from "@/lib/auth";

const PROVIDERS = [
  { id: "google", label: "Google" },
  { id: "apple", label: "Apple" },
  { id: "linkedin_oidc", label: "LinkedIn" },
  { id: "facebook", label: "Facebook" },
] as const;

export function LoginPanel({ providers, next, locale, error }: { providers: string[]; next: string; locale: "tr" | "en"; error?: string }) {
  const tr = locale === "tr";
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const on = (id: string) => providers.includes(id);
  const redirectTo = () => `${location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  const oauth = async (id: (typeof PROVIDERS)[number]["id"]) => {
    await browserAuth().auth.signInWithOAuth({ provider: id, options: { redirectTo: redirectTo() } });
  };
  const magic = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    const { error: err } = await browserAuth().auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo() } });
    setState(err ? "error" : "sent");
  };

  return (
    <div className="card p-6">
      <h1 className="text-2xl font-bold">{tr ? "Giriş yap veya hesap oluştur" : "Sign in or create an account"}</h1>
      <p className="mt-1 text-sm text-mute">{tr ? "Planlarını ve kaydettiklerini her cihazda gör." : "See your plans and saved items on every device."}</p>
      {!providers.length && (
        <p className="mt-4 rounded-xl bg-sand/70 p-3 text-sm">{tr ? "Hesap sistemi son kurulum aşamasında; giriş çok yakında açılacak." : "Accounts are in final setup; sign-in opens very soon."}</p>
      )}
      {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{tr ? "Giriş tamamlanamadı. Lütfen tekrar deneyin." : "Sign-in could not be completed. Please try again."}</p>}

      <div className="mt-5 space-y-2">
        {PROVIDERS.map((p) => (
          <button key={p.id} type="button" disabled={!on(p.id)} onClick={() => oauth(p.id)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-ink/15 bg-white px-4 py-3 font-semibold disabled:cursor-not-allowed disabled:opacity-45">
            {tr ? `${p.label} ile devam et` : `Continue with ${p.label}`}{!on(p.id) && <span className="text-xs font-normal text-mute">· {tr ? "yakında" : "soon"}</span>}
          </button>
        ))}
      </div>

      <div className="my-5 flex items-center gap-3 text-xs text-mute"><span className="h-px flex-1 bg-ink/10" />{tr ? "veya e-posta" : "or email"}<span className="h-px flex-1 bg-ink/10" /></div>
      {state === "sent" ? (
        <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{tr ? `Giriş bağlantısı ${email} adresine gönderildi. E-postandaki bağlantıya tıkla.` : `A sign-in link was sent to ${email}. Click the link in your email.`}</p>
      ) : (
        <form onSubmit={magic} className="space-y-2">
          <label className="flex items-center gap-2 rounded-xl border border-ink/15 bg-white px-4"><Mail className="size-4 text-ink/40" />
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={!on("email")} placeholder={tr ? "E-posta adresin" : "Your email"} className="h-12 w-full bg-transparent text-[16px] outline-none" autoComplete="email" />
          </label>
          <button disabled={!on("email") || state === "sending"} className="btn-ink w-full justify-center disabled:opacity-45">{state === "sending" ? (tr ? "Gönderiliyor…" : "Sending…") : tr ? "Giriş bağlantısı gönder" : "Send sign-in link"}</button>
          {state === "error" && <p className="text-sm text-red-700">{tr ? "Bağlantı gönderilemedi. Biraz sonra tekrar dene." : "Could not send the link. Try again shortly."}</p>}
        </form>
      )}
      <p className="mt-5 text-xs text-mute">{tr ? "Devam ederek NEF Travel'ın kullanım koşullarını ve gizlilik bildirimini kabul edersin. Yalnızca hesabın için gereken en az veriyi saklarız; şifre tutmayız." : "By continuing you accept NEF Travel's terms and privacy notice. We keep only the minimum data your account needs and store no passwords."}</p>
    </div>
  );
}
