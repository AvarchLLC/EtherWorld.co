"use client";

import { useEffect, useRef } from "react";

const CLIENT_ID = "ca-pub-1430925999720527";

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

type Variant = "sidebar" | "in-article" | "in-feed";

const CONFIG: Record<
  Variant,
  { slot: string; format: string; layout?: string; layoutKey?: string; style: React.CSSProperties }
> = {
  sidebar: {
    slot: "2068493232",
    format: "auto",
    style: { display: "block", minHeight: "250px" },
  },
  "in-article": {
    slot: "8522230682",
    format: "fluid",
    layout: "in-article",
    style: { display: "block", textAlign: "center" },
  },
  "in-feed": {
    slot: "8522230682",
    format: "fluid",
    layoutKey: "-i0+c+d-dh+oz",
    style: { display: "block" },
  },
};

/**
 * Strategic Google AdSense slot.
 * Auto-collapses via CSS when `data-ad-status="unfilled"` so blank boxes never appear.
 */
export function AdSlot({ variant, className = "" }: { variant: Variant; className?: string }) {
  const pushed = useRef(false);
  const cfg = CONFIG[variant];

  useEffect(() => {
    if (pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Adblocker or script not ready yet
    }
  }, []);

  if (process.env.NODE_ENV !== "production") return null;

  return (
    <aside
      aria-label="Advertisement"
      className={`ew-ad-wrap rounded-2xl border border-line bg-surface/50 p-3 ${className}`}
    >
      <p className="mb-2 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-muted">
        Advertisement
      </p>
      <ins
        className="adsbygoogle"
        style={cfg.style}
        data-ad-client={CLIENT_ID}
        data-ad-slot={cfg.slot}
        data-ad-format={cfg.format}
        {...(cfg.layout ? { "data-ad-layout": cfg.layout } : {})}
        {...(cfg.layoutKey ? { "data-ad-layout-key": cfg.layoutKey } : {})}
        {...(variant === "sidebar" ? { "data-full-width-responsive": "true" } : {})}
      />
    </aside>
  );
}
