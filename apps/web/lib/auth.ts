import { createBrowserClient, createServerClient } from "@supabase/ssr";
import { NEF_SUPABASE_KEY, NEF_SUPABASE_URL } from "./env";

/** Providers switched on in Supabase Auth (comma list in NEXT_PUBLIC_AUTH_PROVIDERS): email, google, apple, linkedin_oidc, facebook. */
export const AUTH_PROVIDERS = (process.env.NEXT_PUBLIC_AUTH_PROVIDERS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
export const accountsEnabled = () => AUTH_PROVIDERS.length > 0;

export const browserAuth = () => createBrowserClient(NEF_SUPABASE_URL, NEF_SUPABASE_KEY);

export async function serverAuth() {
  const { cookies } = await import("next/headers");
  const store = await cookies();
  return createServerClient(NEF_SUPABASE_URL, NEF_SUPABASE_KEY, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => { try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* read-only in server components */ } },
    },
  });
}
