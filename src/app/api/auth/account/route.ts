import { NextResponse, type NextRequest } from "next/server";
import { forwardUserRequest, NO_CACHE, proxyAuth } from "@/lib/auth";

export async function GET(request: NextRequest) {
  return forwardUserRequest("/account", request, "GET");
}

async function forwardWithCookies(request: NextRequest, method: "PATCH" | "DELETE", body?: string) {
  try {
    const cookie = request.headers.get("cookie") ?? "";
    const upstream = await proxyAuth("/account", {
      method,
      headers: cookie ? { cookie } : {},
      body,
    });
    const data = await upstream.json().catch(() => ({ error: "Invalid response" }));
    const res = NextResponse.json(data, { status: upstream.status, headers: NO_CACHE });
    for (const sc of upstream.headers.getSetCookie?.() ?? []) {
      res.headers.append("set-cookie", sc);
    }
    return res;
  } catch {
    return NextResponse.json({ error: "Service unavailable" }, { status: 502, headers: NO_CACHE });
  }
}

export async function PATCH(request: NextRequest) {
  const body = await request.text();
  return forwardWithCookies(request, "PATCH", body);
}

export async function DELETE(request: NextRequest) {
  return forwardWithCookies(request, "DELETE");
}
