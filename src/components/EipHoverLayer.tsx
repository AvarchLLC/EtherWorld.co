"use client";

import { useEffect } from "react";
import { eipKey, eipLabel, statusHue, type EipMeta } from "@/lib/eip-shared";

const HREF_RE = /eipsinsight\.com\/(eips|ercs)\/(\d+)/;
const HIDE_DELAY_MS = 150;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Progressive enhancement over the plain `.eip-ref` links `content.ts` already puts in the article body:
 * on hover/focus (pointer devices only — touch keeps the plain tap-through link), shows a small card with
 * the same data already fetched for the "Standards in this story" panel. No extra network calls.
 */
export function EipHoverLayer({ eips }: { eips: EipMeta[] }) {
  useEffect(() => {
    if (eips.length === 0) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const byKey = new Map(eips.map((e) => [eipKey(e), e]));
    const links = [...document.querySelectorAll<HTMLAnchorElement>("#article-body a.eip-ref")].filter((a) => {
      const m = HREF_RE.exec(a.href);
      return m && byKey.has(eipKey({ kind: m[1] === "ercs" ? "erc" : "eip", number: Number(m[2]) }));
    });
    if (links.length === 0) return;

    const card = document.createElement("div");
    card.className = "eip-hovercard";
    card.setAttribute("role", "presentation");
    document.body.appendChild(card);

    let hideTimer = 0;
    const cancelHide = () => {
      if (hideTimer) {
        window.clearTimeout(hideTimer);
        hideTimer = 0;
      }
    };
    const hide = () => {
      hideTimer = window.setTimeout(() => card.removeAttribute("data-show"), HIDE_DELAY_MS);
    };

    const show = (anchor: HTMLAnchorElement, eip: EipMeta) => {
      cancelHide();
      const hue = statusHue(eip.status);
      card.innerHTML = `
        <div class="ehc-top">
          <span class="ehc-label">${esc(eipLabel(eip))}</span>
          <span class="ehc-status" style="background:color-mix(in srgb, ${hue} 16%, transparent);color:color-mix(in srgb, ${hue} 82%, var(--ink))">${esc(eip.status)}</span>
        </div>
        <p class="ehc-title">${esc(eip.title)}</p>
        ${eip.description ? `<p class="ehc-desc">${esc(eip.description)}</p>` : ""}
        <p class="ehc-cta">EIPsInsight ↗</p>
      `;

      const r = anchor.getBoundingClientRect();
      const width = 304; // matches .eip-hovercard's width
      const left = Math.min(Math.max(8, r.left), window.innerWidth - width - 8);
      const below = r.bottom + 10;
      const fitsBelow = below + 140 < window.innerHeight;
      card.style.left = `${left}px`;
      card.style.top = fitsBelow ? `${below}px` : `${Math.max(8, r.top - 150)}px`;
      card.setAttribute("data-show", "true");
    };

    const cleanups = links.map((a) => {
      const m = HREF_RE.exec(a.href)!;
      const eip = byKey.get(eipKey({ kind: m[1] === "ercs" ? "erc" : "eip", number: Number(m[2]) }))!;
      const onEnter = () => show(a, eip);
      a.addEventListener("mouseenter", onEnter);
      a.addEventListener("focus", onEnter);
      a.addEventListener("mouseleave", hide);
      a.addEventListener("blur", hide);
      return () => {
        a.removeEventListener("mouseenter", onEnter);
        a.removeEventListener("focus", onEnter);
        a.removeEventListener("mouseleave", hide);
        a.removeEventListener("blur", hide);
      };
    });
    // Moving the pointer onto the card itself shouldn't dismiss it (it sits just outside the link's own box).
    card.addEventListener("mouseenter", cancelHide);
    card.addEventListener("mouseleave", hide);

    return () => {
      cancelHide();
      cleanups.forEach((fn) => fn());
      card.remove();
    };
  }, [eips]);

  return null;
}
