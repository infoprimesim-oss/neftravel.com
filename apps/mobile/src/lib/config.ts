// Public values only. The mobile app talks to the same NEF backend as the web (never to primeSIM's private systems).
export const API_BASE = process.env.EXPO_PUBLIC_API_BASE ?? "https://neftravel.com";
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "https://nexecrvgtklnmthrswhx.supabase.co";
export const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_oqKzGQsPyrR-3x-lKRkXyQ_I1hc62IQ";
export const api = (path: string) => `${API_BASE}${path}`;
