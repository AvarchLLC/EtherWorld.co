import "server-only";

export const OTP_BACKEND_URL = (process.env.OTP_BACKEND_URL || process.env.GHOST_URL || "https://etherworld.co").replace(/\/+$/, "");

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
