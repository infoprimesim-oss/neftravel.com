import { NextResponse, type NextRequest } from "next/server";

// Basic auth for the operations console and agent controls.
export function proxy(req: NextRequest) {
  const pw = process.env.OPS_PASSWORD;
  const user = process.env.OPS_USER ?? "nef";
  if (!pw) return new NextResponse("Ops console disabled (OPS_PASSWORD not set)", { status: 503 });
  const h = req.headers.get("authorization") ?? "";
  if (h.startsWith("Basic ")) {
    const [u, p] = atob(h.slice(6)).split(":");
    if (u === user && p === pw) return NextResponse.next();
  }
  return new NextResponse("Authentication required", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="NEF Ops"' } });
}

export const config = { matcher: ["/ops/:path*", "/api/agents/run", "/api/agents/task", "/api/ops/:path*"] };
