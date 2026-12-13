import type { Metadata } from "next";
import { LoginPanel } from "@/components/login-panel";
import { AUTH_PROVIDERS } from "@/lib/auth";
import { getLocale } from "@/lib/i18n";

export const metadata: Metadata = { title: "Giriş yap · NEF Travel", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  const locale = await getLocale();
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/hesap";
  return (
    <div className="mx-auto max-w-md px-5 pb-24 pt-12">
      <LoginPanel providers={AUTH_PROVIDERS} next={safeNext} locale={locale} error={error} />
    </div>
  );
}
