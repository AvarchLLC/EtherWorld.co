"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { openAuthModal } from "./AuthModal";
import type { NavGroup } from "@/lib/types";

export function MobileNav({ groups }: { groups: NavGroup[] }) {
  const [open, setOpen] = useState(false);

  // Any link tapped inside the drawer navigates, so close it (no effect/state-sync needed).
  const close = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("a")) setOpen(false);
  };

  // lock body scroll while the drawer is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        className="inline-flex size-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface"
      >
        <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden>
          {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>

      {/* Portalled to <body>: the sticky header's backdrop-filter would otherwise become the containing block for this fixed panel. */}
      {open &&
        createPortal(
        <div id="mobile-nav" className="fixed inset-x-0 top-[4.25rem] bottom-0 z-50 flex flex-col justify-between overflow-y-auto bg-paper px-4 pb-6 pt-4">
          <nav aria-label="Mobile" onClick={close}>
            <ul className="divide-y divide-line">
              {groups.map((g) => (
                <li key={g.label} className="py-1">
                  {g.children.length > 0 ? (
                    <details className="group">
                      <summary className="flex cursor-pointer list-none items-center justify-between py-3 font-display text-xl font-semibold text-ink">
                        {g.label}
                        <svg className="size-4 text-muted transition-transform group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </summary>
                      <ul className="grid grid-cols-2 gap-x-4 pb-3">
                        {g.children.map((c) => (
                          <li key={c.url + c.label}>
                            <Link href={c.url} className="block py-2 text-[0.95rem] text-ink-2 hover:text-accent-text">
                              {c.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : (
                    <Link href={g.url ?? "/"} className="block py-3 font-display text-xl font-semibold text-ink">
                      {g.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-auto grid gap-3 pt-6" onClick={close}>
            <button type="button" onClick={() => openAuthModal("subscribe")} className="btn btn-primary w-full py-3.5">
              Subscribe to the newsletter
            </button>
            <button type="button" onClick={() => openAuthModal("signin")} className="btn btn-ghost w-full py-3.5">
              Sign in
            </button>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
