// Public values are safe to ship (publishable keys, RLS-protected).
export const NEF_SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://nexecrvgtklnmthrswhx.supabase.co";
export const NEF_SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_oqKzGQsPyrR-3x-lKRkXyQ_I1hc62IQ";

// primeSIM public catalogue (read-only, RLS: active products only)
export const PRIMESIM_SUPABASE_URL = process.env.PRIMESIM_SUPABASE_URL ?? "https://lqcoqzqagdejxwnywaxq.supabase.co";
export const PRIMESIM_SUPABASE_KEY = process.env.PRIMESIM_PUBLISHABLE_KEY ?? "sb_publishable_Vm0qYA1pZUNOkKLbe4A1yw_vYPB34d4";
export const PRIMESIM_STORE = process.env.PRIMESIM_STORE_URL ?? "https://www.theprimesim.com";
// Neutral UTM tagging only. A primeSIM ?ref= affiliate code is NOT used until the
// primeSIM team creates one in their own console (keeps the two systems independent).
export const PRIMESIM_LINK_PARAMS = process.env.PRIMESIM_LINK_PARAMS ?? "utm_source=neftravel&utm_medium=marketplace";

// Server-only secrets
export const svcToken = () => {
  const t = process.env.NEF_SVC_TOKEN;
  if (!t) throw new Error("NEF_SVC_TOKEN missing");
  return t;
};

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://neftravel.com";
export const CONCIERGE_MODEL = process.env.CONCIERGE_MODEL ?? "anthropic/claude-sonnet-5.5";
