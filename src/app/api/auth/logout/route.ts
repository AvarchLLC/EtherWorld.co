import { NextResponse } from "next/server";
import { proxyAuth } from "@/lib/auth";

export async function POST() {
  try {
    const upstream = await proxyAuth("/logout", { method: "POST" });
    const data = await upstream.json().catch(() => ({ success: true }));
    const res = NextResponse.json(data, { status: upstream.status });
    const setCookie = upstream.headers.get("set-cookie");
    if (setCookie) {
      res.headers.set("set-cookie", setCookie);
    } else {
      res.cookies.delete("ew_session");
    }
    return res;
  } catch {
    const res = NextResponse.json({ success: true });
    res.cookies.delete("ew_session");
    return res;
  }
}
