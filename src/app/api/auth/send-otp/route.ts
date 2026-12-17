import { NextResponse, type NextRequest } from "next/server";
import { proxyAuth } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const upstream = await proxyAuth("/send-otp", { method: "POST", body });
    const data = await upstream.json().catch(() => ({ error: "Invalid response" }));
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ error: "Authentication service unavailable." }, { status: 502 });
  }
}
