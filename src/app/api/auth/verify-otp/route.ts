import { NextResponse, type NextRequest } from "next/server";
import { proxyAuth } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const upstream = await proxyAuth("/verify-otp", { method: "POST", body });
    const data = await upstream.json().catch(() => ({ error: "Invalid response" }));
    const res = NextResponse.json(data, { status: upstream.status });

    const setCookie = upstream.headers.get("set-cookie");
    if (setCookie) {
      res.headers.set("set-cookie", setCookie);
    }
    return res;
  } catch {
    return NextResponse.json({ error: "Authentication service unavailable." }, { status: 502 });
  }
}
