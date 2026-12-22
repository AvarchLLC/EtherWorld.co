import { NextResponse, type NextRequest } from "next/server";
import { GHOST_INTERNAL_URL, ghostInternalHeaders } from "@/lib/site";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Newsletter sign-up. Ghost owns the member list and sends the double-opt-in email, so this route only
 * relays the request to Ghost's members API (keeping the browser off the CMS origin and out of CORS).
 */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { email?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  try {
    // Recent Ghost versions require a short-lived integrity token from the same API.
    const tokenRes = await fetch(`${GHOST_INTERNAL_URL}/members/api/integrity-token/`, {
      headers: ghostInternalHeaders(),
      cache: "no-store",
    });
    const integrityToken = tokenRes.ok ? (await tokenRes.text()).trim() : undefined;

    const res = await fetch(`${GHOST_INTERNAL_URL}/members/api/send-magic-link/`, {
      method: "POST",
      headers: ghostInternalHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ email, emailType: "signup", integrityToken }),
      cache: "no-store",
    });

    if (res.ok) return NextResponse.json({ ok: true }, { status: 201 });

    const detail = (await res.json().catch(() => null)) as { errors?: { message?: string }[] } | null;
    const message = detail?.errors?.[0]?.message;
    return NextResponse.json({ error: message ?? "We couldn’t subscribe you just now. Please try again." }, { status: res.status >= 500 ? 502 : 400 });
  } catch {
    return NextResponse.json({ error: "Subscription service is unreachable. Please try again shortly." }, { status: 502 });
  }
}
