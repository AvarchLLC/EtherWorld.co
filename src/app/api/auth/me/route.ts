import { NextResponse, type NextRequest } from "next/server";
import { proxyAuth } from "@/lib/auth";

const NO_CACHE = { "Cache-Control": "private, no-store", Vary: "Cookie" };

export async function GET(request: NextRequest) {
  try {
    const cookie = request.headers.get("cookie") ?? "";
    const upstream = await proxyAuth("/me", {
      method: "GET",
      headers: cookie ? { cookie } : {},
    });
    const data = await upstream.json().catch(() => ({ authenticated: false, user: null }));
    return NextResponse.json(data, { status: upstream.status, headers: NO_CACHE });
  } catch {
    return NextResponse.json({ authenticated: false, user: null }, { status: 200, headers: NO_CACHE });
  }
}
