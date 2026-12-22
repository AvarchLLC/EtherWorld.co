import "server-only";
import { createHmac } from "node:crypto";
import { GHOST_INTERNAL_URL, ghostInternalHeaders } from "./site";

/* ------------------------------------------------------------ member session */

export type Member = { uuid: string; email: string; name: string | null; status: "free" | "paid" | "comped"; paid: boolean };

/** Only Ghost's own session cookies are forwarded upstream — never the visitor's other cookies. */
function ghostCookies(cookieHeader: string | null): string {
  return (cookieHeader ?? "")
    .split(/;\s*/)
    .filter((c) => c.startsWith("ghost-members-ssr"))
    .join("; ");
}

/** Resolve the signed-in Ghost member from the request's cookies (null when signed out). */
export async function getMember(cookieHeader: string | null): Promise<Member | null> {
  const cookie = ghostCookies(cookieHeader);
  if (!cookie) return null;

  const res = await fetch(`${GHOST_INTERNAL_URL}/members/api/member/`, {
    headers: ghostInternalHeaders({ Cookie: cookie }),
    cache: "no-store",
  });
  if (res.status !== 200) return null; // 204 = no session
  return (await res.json().catch(() => null)) as Member | null;
}

/* ---------------------------------------------------------------- Admin API */

function adminToken(key: string): string {
  const [id, secret] = key.split(":");
  if (!id || !secret) throw new Error("GHOST_ADMIN_API_KEY must look like <id>:<secret>");
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const data = `${b64({ alg: "HS256", typ: "JWT", kid: id })}.${b64({ iat: now, exp: now + 300, aud: "/admin/" })}`;
  const sig = createHmac("sha256", Buffer.from(secret, "hex")).update(data).digest("base64url");
  return `${data}.${sig}`;
}

export type GatedPost = { slug: string; visibility: string; html: string };

/**
 * Full HTML of a members-only post. The public Content API only returns the free preview, so this is the one
 * place the Admin API key is used. It runs server-side only and the result is never cached or sent to non-members.
 */
export async function getFullPost(slug: string): Promise<GatedPost | null> {
  const key = process.env.GHOST_ADMIN_API_KEY;
  if (!key) throw new Error("GHOST_ADMIN_API_KEY is not set");

  const url = `${GHOST_INTERNAL_URL}/ghost/api/admin/posts/slug/${encodeURIComponent(slug)}/?formats=html&fields=slug,visibility,html`;
  const res = await fetch(url, {
    headers: ghostInternalHeaders({ Authorization: `Ghost ${adminToken(key)}`, "Accept-Version": "v6.0" }),
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Ghost admin request failed: ${res.status}`);
  return ((await res.json()) as { posts: GatedPost[] }).posts[0] ?? null;
}

/** Members-only posts need any signed-in member; paid / tier posts need a paying (or comped) one. */
export function canRead(visibility: string, member: Member | null): boolean {
  if (visibility === "public") return true;
  if (!member) return false;
  if (visibility === "members") return true;
  return member.paid || member.status === "paid" || member.status === "comped";
}
