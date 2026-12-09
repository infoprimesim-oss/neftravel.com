import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const l = url.searchParams.get("l") === "en" ? "en" : "tr";
  const back = url.searchParams.get("back") ?? "/";
  const res = NextResponse.redirect(new URL(back.startsWith("/") ? back : "/", req.url));
  res.cookies.set("nef_lang", l, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  return res;
}
