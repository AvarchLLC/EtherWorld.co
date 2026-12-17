"use client";

import { useRef, useState } from "react";

const LANGUAGES = [
  { code: "en", label: "Original (EN)" },
  { code: "es", label: "Español" },
  { code: "hi", label: "हिन्दी" },
  { code: "zh", label: "中文" },
  { code: "fr", label: "Français" },
  { code: "de", label: "Deutsch" },
  { code: "ja", label: "日本語" },
  { code: "ko", label: "한국어" },
] as const;

type ChromeTranslator = {
  translate: (text: string) => Promise<string>;
  destroy?: () => void;
};

type ChromeTranslatorGlobal = {
  availability?: (opts: { sourceLanguage: string; targetLanguage: string }) => Promise<string>;
  create: (opts: { sourceLanguage: string; targetLanguage: string }) => Promise<ChromeTranslator>;
};

async function tryChromeTranslate(targetLang: string, title: string, bodyEl: HTMLElement): Promise<{ title: string; html: string } | null> {
  const api = (globalThis as unknown as { Translator?: ChromeTranslatorGlobal }).Translator;
  if (!api?.create) return null;

  try {
    if (api.availability) {
      const status = await api.availability({ sourceLanguage: "en", targetLanguage: targetLang });
      if (status === "unavailable") return null;
    }

    const translator = await api.create({ sourceLanguage: "en", targetLanguage: targetLang });
    try {
      const translatedTitle = title ? await translator.translate(title) : title;
      const clone = bodyEl.cloneNode(true) as HTMLElement;
      const walker = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          if (parent.closest("code, pre, script, style, svg, .eip-ref")) return NodeFilter.FILTER_REJECT;
          return node.nodeValue?.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
        },
      });

      const nodes: Text[] = [];
      while (walker.nextNode()) nodes.push(walker.currentNode as Text);

      for (const node of nodes) {
        const raw = node.nodeValue ?? "";
        const leading = raw.match(/^\s*/)?.[0] ?? "";
        const trailing = raw.match(/\s*$/)?.[0] ?? "";
        const translated = await translator.translate(raw.trim());
        node.nodeValue = `${leading}${translated}${trailing}`;
      }

      return { title: translatedTitle, html: clone.innerHTML };
    } finally {
      translator.destroy?.();
    }
  } catch {
    return null;
  }
}

export function ArticleTranslator({ slug, title }: { slug: string; title: string }) {
  const [lang, setLang] = useState("en");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const originalRef = useRef<{ title: string; html: string } | null>(null);
  const cacheRef = useRef<Map<string, { title: string; html: string }>>(new Map());

  async function onChange(nextLang: string) {
    const bodyEl = document.getElementById("article-body");
    const titleEl = document.querySelector("article h1");
    if (!bodyEl) return;

    if (!originalRef.current) {
      originalRef.current = {
        title: titleEl?.textContent ?? title,
        html: bodyEl.innerHTML,
      };
    }

    setError(null);

    if (nextLang === "en") {
      setLang("en");
      if (titleEl) titleEl.textContent = originalRef.current.title;
      bodyEl.innerHTML = originalRef.current.html;
      return;
    }

    const cached = cacheRef.current.get(nextLang);
    if (cached) {
      setLang(nextLang);
      if (titleEl) titleEl.textContent = cached.title;
      bodyEl.innerHTML = cached.html;
      return;
    }

    setBusy(true);
    try {
      // Restore original before translating so we always translate from English
      bodyEl.innerHTML = originalRef.current.html;

      let result = await tryChromeTranslate(nextLang, originalRef.current.title, bodyEl);

      if (!result) {
        const res = await fetch("/api/translate/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug,
            lang: nextLang,
            title: originalRef.current.title,
            html: originalRef.current.html,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as { title?: string; html?: string; error?: string };
        if (!res.ok || !data.html) {
          throw new Error(data.error ?? "Translation unavailable.");
        }
        result = { title: data.title ?? originalRef.current.title, html: data.html };
      }

      cacheRef.current.set(nextLang, result);
      setLang(nextLang);
      if (titleEl) titleEl.textContent = result.title;
      bodyEl.innerHTML = result.html;
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="inline-flex flex-col items-center gap-1">
      <label className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-surface/60 px-3.5 text-xs font-semibold text-ink-2 transition-colors hover:border-hi">
        <svg className="size-3.5 text-accent-text" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6" />
        </svg>
        <select
          aria-label="Translate article"
          value={lang}
          disabled={busy}
          onChange={(e) => onChange(e.target.value)}
          className="cursor-pointer bg-transparent pr-1 text-xs font-semibold text-ink focus:outline-none disabled:opacity-60"
        >
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code} className="bg-surface text-ink">
              {busy && l.code === lang ? "Translating…" : l.label}
            </option>
          ))}
        </select>
        {busy && <span className="text-[0.7rem] text-accent-text">Translating…</span>}
      </label>
      {error && <p className="max-w-xs text-center text-[0.72rem] text-accent-text">{error}</p>}
    </div>
  );
}
