"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { openAuthModal, type AuthUser } from "./AuthModal";

/**
 * Header sign-in state backed by our unified OTP backend (/api/auth/me).
 */
export function MemberButton() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me", { credentials: "same-origin" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { authenticated?: boolean; user?: AuthUser | null } | null) => {
        if (!cancelled && data?.authenticated && data.user) setUser(data.user);
      })
      .catch(() => {});

    const onAuthChanged = (e: Event) => {
      const next = (e as CustomEvent<{ user: AuthUser | null }>).detail?.user ?? null;
      setUser(next);
      setMenuOpen(false);
    };
    window.addEventListener("ew-auth-changed", onAuthChanged);
    return () => {
      cancelled = true;
      window.removeEventListener("ew-auth-changed", onAuthChanged);
    };
  }, []);

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" }).catch(() => {});
    window.dispatchEvent(new CustomEvent("ew-auth-changed", { detail: { user: null } }));
  }

  if (user) {
    return (
      <div className="relative ml-2 hidden sm:inline-block">
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="btn btn-ghost gap-2"
          aria-expanded={menuOpen}
        >
          <span className="inline-flex size-2 rounded-full bg-[#1F8A4C]" aria-hidden />
          <span className="max-w-32 truncate">{user.name || user.email}</span>
        </button>
        {menuOpen && (
          <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-2xl border border-line bg-surface p-2 shadow-xl">
            <p className="truncate px-3 py-2 text-xs text-muted">{user.email}</p>
            <Link
              href="/saved/"
              onClick={() => setMenuOpen(false)}
              className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-accent-text"
            >
              Saved stories
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-accent-text"
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => openAuthModal("signin")}
        className="ml-2 hidden rounded-full px-3 py-2 text-[0.9rem] font-semibold text-ink-2 transition-colors hover:text-accent-text sm:inline-block"
      >
        Sign in
      </button>
      <button
        type="button"
        onClick={() => openAuthModal("subscribe")}
        className="btn btn-primary hidden sm:inline-flex"
      >
        Subscribe
      </button>
    </>
  );
}
