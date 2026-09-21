"use client";

import { useState, useSyncExternalStore } from "react";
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

const round = "inline-flex size-10 items-center justify-center rounded-full border border-line text-ink-2 transition-all hover:-translate-y-0.5 hover:border-hi hover:bg-surface hover:text-accent-text";

/**
 * Share controls in three shapes:
 *   rail   – vertical icon column pinned beside the article (desktop)
 *   inline – one compact row under the byline (tablet / phone)
 *   footer – labelled buttons after the article, including the native share sheet on devices that have one
 */
export function ShareBar({ url, title, variant = "footer" }: { url: string; title: string; variant?: Variant }) {
  const [copied, setCopied] = useState(false);
  const canNativeShare = useSyncExternalStore(noopSubscribe, () => typeof navigator !== "undefined" && typeof navigator.share === "function", () => false);
  const enc = encodeURIComponent;

  const targets: { name: string; icon: BrandIcon; href: string }[] = [
    { name: "X", icon: "X", href: `https://twitter.com/intent/tweet?text=${enc(title)}&url=${enc(url)}&via=ether_world` },
    { name: "LinkedIn", icon: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
    { name: "Facebook", icon: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { name: "Reddit", icon: "Reddit", href: `https://www.reddit.com/submit?url=${enc(url)}&title=${enc(title)}` },
    { name: "WhatsApp", icon: "WhatsApp", href: `https://wa.me/?text=${enc(`${title} ${url}`)}` },
    { name: "Telegram", icon: "Telegram", href: `https://t.me/share/url?url=${enc(url)}&text=${enc(title)}` },
    { name: "Bluesky", icon: "Bluesky", href: `https://bsky.app/intent/compose?text=${enc(`${title} ${url}`)}` },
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
    <svg className="size-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {copied ? <path d="m5 12.5 4.5 4.5L19 7.5" /> : (<><rect x="9" y="9" width="11" height="11" rx="2.5" /><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15" /></>)}
    </svg>
  );
  const mailIcon = (
    <svg className="size-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7.5 8 6 8-6" />
    </svg>
  );
  const mailHref = `mailto:?subject=${enc(title)}&body=${enc(`${title}\n${url}`)}`;

  const icons = (
    <>
      {targets.map((t) => (
        <a key={t.name} href={t.href} target="_blank" rel="noopener noreferrer" title={`Share on ${t.name}`} aria-label={`Share on ${t.name}`} className={round}>
          <Glyph name={t.icon} />
        </a>
      ))}
      <a href={mailHref} title="Share by email" aria-label="Share by email" className={round}>
        {mailIcon}
      </a>
      <button type="button" onClick={copy} title={copied ? "Link copied" : "Copy link"} aria-label={copied ? "Link copied" : "Copy link"} className={`${round} ${copied ? "!border-hi !text-accent-text" : ""}`}>
        {copyIcon}
      </button>
    </>
  );

  if (variant === "rail") {
    return (
      <div role="group" aria-label="Share this story" className="flex flex-col items-center gap-2.5">
        <span className="mb-1 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-muted [writing-mode:vertical-rl]">Share</span>
        {icons}
        <span role="status" className="sr-only">{copied ? "Link copied" : ""}</span>
      </div>
    );
  }

  if (variant === "inline") {
    return (
      <div role="group" aria-label="Share this story" className="flex flex-wrap items-center justify-center gap-2">
        {icons}
        <span role="status" className="sr-only">{copied ? "Link copied" : ""}</span>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-surface/60 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-display text-xl font-semibold text-ink">Share this story</p>
        {canNativeShare && (
          <button type="button" onClick={() => navigator.share({ title, url }).catch(() => {})} className="btn btn-gold px-5 py-2.5 text-sm">
            Share…
          </button>
        )}
      </div>
      <div role="group" aria-label="Share this story" className="mt-4 flex flex-wrap gap-2">
        {icons}
      </div>
      <span role="status" className="sr-only">{copied ? "Link copied" : ""}</span>
    </div>
  );
}
