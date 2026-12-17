"use client";

import { useEffect } from "react";

/**
 * Progressive enhancement: attaches a lightweight "Copy" button to every <pre> code block inside #article-body.
 */
export function CodeCopyLayer() {
  useEffect(() => {
    const pres = [...document.querySelectorAll<HTMLPreElement>("#article-body pre")];
    if (pres.length === 0) return;

    const cleanups: (() => void)[] = [];

    for (const pre of pres) {
      if (pre.querySelector(".ew-copy-btn")) continue;
      pre.style.position = "relative";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "ew-copy-btn absolute right-2.5 top-2.5 rounded-lg border border-white/15 bg-black/50 px-2.5 py-1 text-[0.7rem] font-semibold text-white/80 backdrop-blur-sm transition-colors hover:border-[#C99A5B]/60 hover:text-white";
      btn.textContent = "Copy";
      btn.setAttribute("aria-label", "Copy code");

      let timer = 0;
      const onClick = async () => {
        const text = pre.querySelector("code")?.textContent ?? pre.textContent ?? "";
        try {
          await navigator.clipboard.writeText(text);
          btn.textContent = "Copied ✓";
          if (timer) window.clearTimeout(timer);
          timer = window.setTimeout(() => {
            btn.textContent = "Copy";
          }, 1500);
        } catch {
          btn.textContent = "Failed";
        }
      };

      btn.addEventListener("click", onClick);
      pre.appendChild(btn);

      cleanups.push(() => {
        if (timer) window.clearTimeout(timer);
        btn.removeEventListener("click", onClick);
        btn.remove();
      });
    }

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return null;
}
