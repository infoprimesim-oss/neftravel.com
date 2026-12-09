"use client";
import { useEffect } from "react";
import { NEF_SUPABASE_KEY, NEF_SUPABASE_URL } from "@/lib/env";

/** Counts one visit per browser tab session. No cookie, no ID, no IP stored: only day, language and device class. */
export function SessionBeacon({ locale }: { locale: string }) {
  useEffect(() => {
    try {
      if (location.pathname.startsWith("/ops") || sessionStorage.getItem("nef_s")) return;
      sessionStorage.setItem("nef_s", "1");
      const device = matchMedia("(max-width: 768px)").matches ? "mobile" : "desktop";
      fetch(`${NEF_SUPABASE_URL}/rest/v1/rpc/track_session`, {
        method: "POST", keepalive: true,
        headers: { apikey: NEF_SUPABASE_KEY, "content-type": "application/json" },
        body: JSON.stringify({ p_locale: locale, p_device: device }),
      }).catch(() => {});
    } catch { /* storage unavailable: skip */ }
  }, [locale]);
  return null;
}
