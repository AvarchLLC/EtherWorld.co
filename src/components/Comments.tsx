"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  postId: string;
  ghostUrl: string;
  apiKey: string;
  scriptSrc: string;
  accentColor: string;
  publication: string;
  mode: "all" | "paid";
};

function readIsDark(): boolean {
  const theme = document.documentElement.dataset.theme;
  if (theme === "dark") return true;
  if (theme === "light") return false;
  return matchMedia("(prefers-color-scheme: dark)").matches;
}

/** Mounts Ghost's own comments widget (it talks to Ghost's /members/api same-origin, so login carries over). */
export function Comments({ postId, ghostUrl, apiKey, scriptSrc, accentColor, publication, mode }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    const sync = () => setDark(readIsDark());
    sync();

    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const media = matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", sync);

    return () => {
      observer.disconnect();
      media.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (dark === null) return;
    const container = host.current;
    const mount = root.current;
    if (!container || !mount) return;

    mount.innerHTML = "";

    const attrs: Record<string, string> = {
      "data-locale": "en",
      "data-ghost-comments": `${ghostUrl}/`,
      "data-api": `${ghostUrl}/ghost/api/content/`,
      "data-admin": `${ghostUrl}/ghost/`,
      "data-key": apiKey,
      "data-title": "Join the discussion",
      "data-count": "true",
      "data-post-id": postId,
      "data-color-scheme": dark ? "dark" : "light",
      "data-avatar-saturation": "60",
      "data-accent-color": accentColor,
      "data-comments-enabled": mode,
      "data-publication": publication,
    };

    const script = document.createElement("script");
    script.src = scriptSrc;
    script.defer = true;
    script.crossOrigin = "anonymous";
    for (const [k, v] of Object.entries(attrs)) script.setAttribute(k, v);
    container.appendChild(script);

    return () => {
      script.remove();
      mount.innerHTML = "";
    };
  }, [dark, postId, ghostUrl, apiKey, scriptSrc, accentColor, publication, mode]);

  return (
    <section
      ref={host}
      aria-label="Comments"
      className="mx-auto mt-12 max-w-[44rem] rounded-2xl border border-line bg-surface p-6 sm:p-8"
    >
      <div ref={root} id="ghost-comments-root" />
    </section>
  );
}
