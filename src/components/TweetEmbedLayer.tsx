"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    twttr?: {
      widgets?: {
        load: (element?: HTMLElement | null) => void;
      };
    };
  }
}

function activeTheme(): "dark" | "light" {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function syncTweetIframes(theme: "dark" | "light") {
  document.querySelectorAll<HTMLIFrameElement>('.prose-ew iframe[src*="platform.twitter.com"], .prose-ew iframe[src*="x.com"]').forEach((iframe) => {
    try {
      const url = new URL(iframe.src);
      if (url.searchParams.get("theme") !== theme) {
        url.searchParams.set("theme", theme);
        iframe.src = url.toString();
      }
    } catch {
      // ignore malformed src
    }
  });
}

/**
 * Enhances Ghost X/Twitter embed cards inside `.prose-ew`:
 *  - sets `data-theme` on `blockquote.twitter-tweet` to match the active palette
 *  - loads `platform.twitter.com/widgets.js` once and calls `twttr.widgets.load()` (supports client navigation)
 *  - falls back cleanly if X/Twitter is blocked or fails to load
 */
export function TweetEmbedLayer() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".prose-ew");
    if (!root) return;

    const tweets = Array.from(root.querySelectorAll<HTMLElement>("blockquote.twitter-tweet"));
    if (tweets.length === 0) return;

    const theme = activeTheme();
    for (const bq of tweets) {
      bq.setAttribute("data-theme", theme);
    }

    const loadWidgets = () => {
      window.twttr?.widgets?.load(root);
    };

    if (window.twttr?.widgets) {
      loadWidgets();
    } else if (!document.querySelector('script[src*="platform.twitter.com/widgets.js"]')) {
      const script = document.createElement("script");
      script.src = "https://platform.twitter.com/widgets.js";
      script.async = true;
      script.charset = "utf-8";
      script.onload = loadWidgets;
      document.body.appendChild(script);
    } else {
      const existing = document.querySelector<HTMLScriptElement>('script[src*="platform.twitter.com/widgets.js"]');
      existing?.addEventListener("load", loadWidgets, { once: true });
    }

    // If widgets.js is blocked (adblocker / network), reveal a styled fallback after 5s instead of a permanent skeleton.
    const fallbackTimer = window.setTimeout(() => {
      for (const bq of tweets) {
        const card = bq.closest<HTMLElement>(".kg-embed-card");
        if (card && !card.querySelector(".twitter-tweet-rendered")) {
          card.setAttribute("data-tweet-fallback", "true");
        }
      }
    }, 5000);

    const observer = new MutationObserver(() => {
      syncTweetIframes(activeTheme());
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      window.clearTimeout(fallbackTimer);
      observer.disconnect();
    };
  }, []);

  return null;
}
