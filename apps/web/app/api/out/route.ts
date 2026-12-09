import { nef } from "@/lib/supabase";
import { NextResponse } from "next/server";

// Outbound click to a partner (logged as a redirected booking intent).
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("l");
  if (!id) return NextResponse.redirect(new URL("/", req.url));
  const { data } = await nef.from("listings").select("id,deeplink,vertical,price_usd,provider").eq("id", id).maybeSingle();
  if (!data?.deeplink) return NextResponse.redirect(new URL("/", req.url));
  return NextResponse.redirect(data.deeplink, 302);
}
