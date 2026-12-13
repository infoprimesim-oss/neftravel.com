import { NextResponse } from "next/server";
import { serverAuth } from "@/lib/auth";

// OAuth / magic-link return: exchange the code for a session cookie, then go to `next` (same-site paths only).
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const nextRaw = url.searchParams.get("next") ?? "/hesap";
  const next = nextRaw.startsWith("/") && !nextRaw.startsWith("//") ? nextRaw : "/hesap";
  if (code) {
    const sb = await serverAuth();
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, url.origin));
  }
  return NextResponse.redirect(new URL("/giris?error=1", url.origin));
}
