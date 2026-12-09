import { createClient } from "@supabase/supabase-js";
import { NEF_SUPABASE_KEY, NEF_SUPABASE_URL, PRIMESIM_SUPABASE_KEY, PRIMESIM_SUPABASE_URL, svcToken } from "./env";

const opts = { auth: { persistSession: false, autoRefreshToken: false } } as const;

export const nef = createClient(NEF_SUPABASE_URL, NEF_SUPABASE_KEY, opts);
export const primesim = createClient(PRIMESIM_SUPABASE_URL, PRIMESIM_SUPABASE_KEY, opts);

/** Calls a service RPC (svc_*) — only works server side with NEF_SVC_TOKEN. */
export async function svc<T = unknown>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await nef.rpc(fn, { p_token: svcToken(), ...args });
  if (error) throw new Error(`${fn}: ${error.message}`);
  return data as T;
}
