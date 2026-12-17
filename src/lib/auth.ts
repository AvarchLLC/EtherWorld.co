import "server-only";
import { NextResponse, type NextRequest } from "next/server";

export const OTP_BACKEND_URL = (process.env.OTP_BACKEND_URL || process.env.GHOST_URL || "https://etherworld.co").replace(/\/+$/, "");

export const NO_CACHE = { "Cache-Control": "private, no-store", Vary: "Cookie" };

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  authProvider: string;
  createdAt?: string;
};

export async function proxyAuth(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(`${OTP_BACKEND_URL}/auth${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });
}

export async function forwardUserRequest(path: string, request: NextRequest, method: string, body?: string) {
  try {
    const cookie = request.headers.get("cookie") ?? "";
    const upstream = await proxyAuth(path, {
      method,
      headers: cookie ? { cookie } : {},
      body,
    });
    const data = await upstream.json().catch(() => ({ error: "Invalid response" }));
    return NextResponse.json(data, { status: upstream.status, headers: NO_CACHE });
  } catch {
    return NextResponse.json({ error: "Service unavailable" }, { status: 502, headers: NO_CACHE });
  }
}
