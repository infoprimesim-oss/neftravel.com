import "react-native-url-polyfill/auto";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "./config";

export const nef = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

export type Vertical = { slug: string; names: Record<string, string>; taglines: Record<string, string>; status: string };
export type Destination = { slug: string; city: string; country: string; hero_image: string | null; summary: Record<string, string>; is_featured: boolean };
export type Listing = { id: string; vertical: string; title: string; subtitle: string | null; provider: string; price_usd: number | null; price_unit: string | null; rating: number | null; image: string | null; deeplink: string | null; is_demo: boolean; attributes?: { mode?: string } | null };
