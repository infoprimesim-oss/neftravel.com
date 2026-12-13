import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink, Heart } from "lucide-react";
import { SignOutButton } from "@/components/sign-out-button";
import { serverAuth } from "@/lib/auth";
import { getLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Hesabım · NEF Travel", robots: { index: false, follow: false } };

export default async function AccountPage() {
  const locale = await getLocale();
  const tr = locale === "tr";
  const sb = await serverAuth();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/giris?next=/hesap");
  const { data: saved } = await sb.from("saved_items").select("id,kind,title,subtitle,url,created_at").order("created_at", { ascending: false }).limit(100);
  const provider = (user.app_metadata?.provider as string | undefined) ?? "email";

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-5 pb-24 pt-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">{tr ? "Hesabım" : "My account"}</p>
          <h1 className="display text-4xl">{(user.user_metadata?.full_name as string) || user.email}</h1>
          <p className="text-sm text-mute">{user.email} · {provider}</p>
        </div>
        <SignOutButton label={tr ? "Çıkış yap" : "Sign out"} />
      </div>

      <section id="kaydedilenler" className="card p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold"><Heart className="size-5 text-red-500" />{tr ? "Kaydedilenler" : "Saved"}</h2>
        {saved?.length ? (
          <ul className="mt-3 divide-y divide-black/5">
            {saved.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span><span className="font-semibold">{s.title}</span>{s.subtitle && <span className="block text-xs text-mute">{s.subtitle}</span>}</span>
                {s.url && <a href={s.url} rel="nofollow" className="flex items-center gap-1 text-sea">{tr ? "Aç" : "Open"}<ExternalLink className="size-3.5" /></a>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-mute">{tr ? "Henüz kaydettiğin bir şey yok. Arama sonuçlarındaki kalp simgesiyle kaydedebilirsin." : "Nothing saved yet. Use the heart icon on search results."}</p>
        )}
        <Link href="/ara" className="btn-ink mt-4 inline-flex">{tr ? "Aramaya başla" : "Start searching"}</Link>
      </section>

      <section className="card p-6 text-sm">
        <h2 className="font-bold">{tr ? "Verilerin" : "Your data"}</h2>
        <p className="mt-1 text-mute">{tr ? "Hesabın için yalnızca e-posta adresin, giriş yöntemin ve kaydettiğin öğeler saklanır. Hesabının silinmesini istersen destek ekibimize yaz; tüm verilerin silinir." : "Only your email, sign-in method and saved items are stored. To delete your account, contact support and all your data will be erased."}</p>
      </section>
    </div>
  );
}
