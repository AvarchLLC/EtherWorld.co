"use client";

import { useEffect, useId, useState } from "react";

export type AuthMode = "signin" | "subscribe";

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  authProvider: string;
};

export function openAuthModal(mode: AuthMode = "signin") {
  window.dispatchEvent(new CustomEvent("ew-open-auth", { detail: { mode } }));
}

export function AuthModal() {
  const emailId = useId();
  const codeId = useId();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AuthMode>("signin");
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [subscribe, setSubscribe] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<{ mode?: AuthMode }>).detail;
      const nextMode = detail?.mode ?? "signin";
      setMode(nextMode);
      setSubscribe(nextMode === "subscribe");
      setStep("email");
      setCode("");
      setError(null);
      setOpen(true);
    };
    window.addEventListener("ew-open-auth", onOpen);
    return () => window.removeEventListener("ew-open-auth", onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  async function sendOtp(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!cleaned) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleaned }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to send verification code.");
      setEmail(cleaned);
      setStep("code");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    const trimmedCode = code.trim();
    if (!trimmedCode) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email, code: trimmedCode, subscribe }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; user?: AuthUser };
      if (!res.ok) throw new Error(data.error ?? "Invalid verification code.");
      window.dispatchEvent(new CustomEvent("ew-auth-changed", { detail: { user: data.user ?? null } }));
      setOpen(false);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ew-auth-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="relative w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-full p-2 text-muted transition-colors hover:bg-surface-2 hover:text-ink"
        >
          <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        <p className="kicker mb-2 text-xs">EtherWorld Account</p>
        <h2 id="ew-auth-title" className="font-display text-2xl font-bold tracking-tight text-ink">
          {step === "email"
            ? mode === "subscribe"
              ? "Subscribe & Sign In"
              : "Sign in to EtherWorld"
            : "Enter 6-digit code"}
        </h2>
        <p className="mt-2 text-sm text-ink-2">
          {step === "email"
            ? "One account across EtherWorld web and the iOS app. We'll email you a 6-digit code."
            : `We sent a 6-digit verification code to ${email}.`}
        </p>

        {step === "email" ? (
          <form onSubmit={sendOtp} className="mt-6 space-y-4">
            <div>
              <label htmlFor={emailId} className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
                Email address
              </label>
              <input
                id={emailId}
                type="email"
                required
                autoFocus
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={busy}
                className="h-11 w-full rounded-xl border border-line bg-paper px-4 text-sm text-ink placeholder:text-muted focus:border-accent-text focus:outline-none"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-2">
              <input
                type="checkbox"
                checked={subscribe}
                onChange={(e) => setSubscribe(e.target.checked)}
                className="size-4 accent-[#8B1E2D]"
              />
              Also subscribe to the weekly EtherWorld digest
            </label>

            {error && <p className="text-sm font-medium text-accent-text">{error}</p>}

            <button type="submit" disabled={busy} className="btn btn-primary w-full py-3 text-sm disabled:opacity-60">
              {busy ? "Sending code…" : "Continue with Email"}
            </button>
          </form>
        ) : (
          <form onSubmit={verifyOtp} className="mt-6 space-y-4">
            <div>
              <label htmlFor={codeId} className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
                Verification code
              </label>
              <input
                id={codeId}
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                disabled={busy}
                className="h-12 w-full rounded-xl border border-line bg-paper px-4 text-center font-mono text-xl tracking-[0.4em] text-ink placeholder:text-muted focus:border-accent-text focus:outline-none"
              />
            </div>

            {error && <p className="text-sm font-medium text-accent-text">{error}</p>}

            <button type="submit" disabled={busy || code.length < 6} className="btn btn-primary w-full py-3 text-sm disabled:opacity-60">
              {busy ? "Verifying…" : "Verify & Sign In"}
            </button>

            <div className="flex items-center justify-between pt-1 text-xs text-muted">
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setCode("");
                  setError(null);
                }}
                className="hover:text-accent-text"
              >
                ← Change email
              </button>
              <button type="button" onClick={sendOtp} disabled={busy} className="hover:text-accent-text">
                Resend code
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
