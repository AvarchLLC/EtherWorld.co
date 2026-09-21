"use client";

import { useId, useState } from "react";

type State = { status: "idle" | "loading" | "success" | "error"; message?: string };

export function NewsletterForm({ tone = "band", className = "" }: { tone?: "band" | "paper"; className?: string }) {
  const id = useId();
  const [state, setState] = useState<State>({ status: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const email = String(new FormData(form).get("email") ?? "").trim();
    if (!email) return;

    setState({ status: "loading" });
    try {
      const res = await fetch("/api/subscribe/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
      form.reset();
      setState({ status: "success", message: "Check your inbox — we sent you a confirmation link." });
    } catch (err) {
      setState({ status: "error", message: (err as Error).message });
    }
  }

  const band = tone === "band";

  return (
    <form onSubmit={onSubmit} className={className} noValidate={false}>
      <label htmlFor={id} className="sr-only">
        Email address
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={id}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          disabled={state.status === "loading"}
          className={`h-12 min-w-0 flex-1 rounded-full border px-5 text-base focus:outline-none focus-visible:ring-2 ${
            band
              ? "border-white/25 bg-white/10 text-white placeholder:text-white/60 focus-visible:ring-white"
              : "border-line bg-paper text-ink placeholder:text-muted focus-visible:ring-accent-text"
          }`}
        />
        <button
          type="submit"
          disabled={state.status === "loading"}
          className={`btn h-12 px-6 text-base disabled:opacity-60 ${band ? "bg-white text-accent hover:bg-white/90" : "btn-primary"}`}
        >
          {state.status === "loading" ? "Subscribing…" : "Subscribe"}
        </button>
      </div>
      <p aria-live="polite" className={`mt-3 min-h-5 text-sm ${state.status === "error" ? (band ? "text-white" : "text-accent-text") : band ? "text-white/80" : "text-muted"}`}>
        {state.message ?? "Free weekly digest. No spam — unsubscribe anytime."}
      </p>
    </form>
  );
}
