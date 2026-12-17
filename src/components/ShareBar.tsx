"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ICON_PATHS, type BrandIcon } from "./icons";

type Variant = "rail" | "inline" | "footer";

const noopSubscribe = () => () => {};

function Glyph({ name, className = "size-[18px]" }: { name: BrandIcon; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}

const round =
  "inline-flex size-9 items-center justify-center rounded-full border border-line text-ink-2 transition-all hover:-translate-y-0.5 hover:border-hi hover:bg-surface hover:text-accent-text";

/**
 * Share controls:
 *   rail   – compact vertical column pinned beside the article (X, LinkedIn, Copy + More popover)
 *   inline – compact horizontal row under the byline (tablet / phone)
 */
export function ShareBar({ url, title, variant = "rail" }: { url: string; title: string; variant?: Variant }) {
  const [copied, setCopied] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const canNativeShare = useSyncExternalStore(
    noopSubscribe,
    () => typeof navigator !== "undefined" && typeof navigator.share === "function",
    () => false,
  );
  const enc = encodeURIComponent;

  useEffect(() => {
    if (!moreOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setMoreOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [moreOpen]);

  const primaryTargets: { name: string; icon: BrandIcon; href: string }[] = [
    { name: "X", icon: "X", href: `https://twitter.com/intent/tweet?text=${enc(title)}&url=${enc(url)}&via=ether_world` },
    { name: "LinkedIn", icon: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
  ];

  const extraTargets: { name: string; icon: BrandIcon; href: string }[] = [
    { name: "Bluesky", icon: "Bluesky", href: `https://bsky.app/intent/compose?text=${enc(`${title} ${url}`)}` },
    { name: "Telegram", icon: "Telegram", href: `https://t.me/share/url?url=${enc(url)}&text=${enc(title)}` },
    { name: "WhatsApp", icon: "WhatsApp", href: `https://wa.me/?text=${enc(`${title} ${url}`)}` },
    { name: "Reddit", icon: "Reddit", href: `https://www.reddit.com/submit?url=${enc(url)}&title=${enc(title)}` },
    { name: "Facebook", icon: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
  ];

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy this link", url);
    }
  }

  const copyIcon = (
    <svg className="size-[16px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {copied ? (
        <path d="m5 12.5 4.5 4.5L19 7.5" />
      ) : (
        <>
          <rect x="9" y="9" width="11" height="11" rx="2.5" />
          <path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15" />
        </>
      )}
    </svg>
  );

  const mailHref = `mailto:?subject=${enc(title)}&body=${enc(`${title}\n${url}`)}`;

  const compactControls = (
    <>
      {primaryTargets.map((t) => (
        <a key={t.name} href={t.href} target="_blank" rel="noopener noreferrer" title={`Share on ${t.name}`} aria-label={`Share on ${t.name}`} className={round}>
          <Glyph name={t.icon} className="size-[16px]" />
        </a>
      ))}
      <button
        type="button"
        onClick={copy}
        title={copied ? "Link copied" : "Copy link"}
        aria-label={copied ? "Link copied" : "Copy link"}
        className={`${round} ${copied ? "!border-hi !text-accent-text" : ""}`}
      >
        {copyIcon}
      </button>
      <div ref={moreRef} className="relative">
        <button
          type="button"
          onClick={() => setMoreOpen((v) => !v)}
          aria-expanded={moreOpen}
          title="More share options"
          aria-label="More share options"
          className={`${round} ${moreOpen ? "!border-hi !bg-surface !text-accent-text" : ""}`}
        >
          <svg className="size-[16px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <circle cx="5" cy="12" r="2" />
            <circle cx="12" cy="12" r="2" />
            <circle cx="19" cy="12" r="2" />
          </svg>
        </button>
        {moreOpen && (
          <div
            className={`absolute z-50 w-44 rounded-2xl border border-line bg-surface p-1.5 shadow-xl ${
              variant === "rail" ? "left-full top-0 ml-2.5" : "left-1/2 top-full mt-2 -translate-x-1/2"
            }`}
          >
            {extraTargets.map((t) => (
              <a
                key={t.name}
                href={t.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMoreOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-accent-text"
              >
                <Glyph name={t.icon} className="size-3.5" />
                {t.name}
              </a>
            ))}
            <a
              href={mailHref}
              onClick={() => setMoreOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-accent-text"
            >
              <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="3" y="5" width="18" height="14" rx="2.5" />
                <path d="m4 7.5 8 6 8-6" />
              </svg>
              Email
            </a>
            {canNativeShare && (
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  navigator.share({ title, url }).catch(() => {});
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-accent-text"
              >
                <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13" />
                </svg>
                Share…
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );

  if (variant === "rail") {
    return (
      <div role="group" aria-label="Share this story" className="flex flex-col items-center gap-2">
        {compactControls}
        <span role="status" className="sr-only">
          {copied ? "Link copied" : ""}
        </span>
      </div>
    );
  }

  return (
    <div role="group" aria-label="Share this story" className="flex flex-wrap items-center justify-center gap-2">
      {compactControls}
      <span role="status" className="sr-only">
        {copied ? "Link copied" : ""}
      </span>
    </div>
  );
}
