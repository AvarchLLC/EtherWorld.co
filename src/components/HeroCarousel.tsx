"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ViewTransition } from "react";
import { Cover } from "./Cover";

export type HeroSlide = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  image: string | null;
  kicker?: { name: string; slug: string };
  author?: string;
  date: string;
  reading?: string;
};

const SLIDE_MS = 7000;

/**
 * Cinematic top-stories hero. The thumbnail art is shown whole (it carries its own headline plate), text sits beside it.
 * Autoplay is driven by a CSS progress animation (`animationend` → next slide), so `prefers-reduced-motion` and
 * the pause button simply stop the animation. Nothing autoplays without a visible way to pause it (WCAG 2.2.2).
 */
export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovering, setHovering] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const tablistRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const list = tablistRef.current;
    const tab = tabs.current[index];
    if (!list || !tab) return;
    if (list.scrollWidth <= list.clientWidth) return;
    const targetLeft = tab.offsetLeft - 16;
    list.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }, [index]);

  const go = (i: number) => setIndex((i + slides.length) % slides.length);
  const running = playing && !hovering && slides.length > 1;

  function onKeyDown(e: React.KeyboardEvent) {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (index + dir + slides.length) % slides.length;
    setIndex(next);
    tabs.current[next]?.focus();
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Top stories"
      className="relative overflow-hidden"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={() => setHovering(false)}
    >
      <div aria-hidden className="glow-top pointer-events-none absolute inset-0" />

      <div className="page-container relative pb-8 pt-8 lg:pb-12 lg:pt-14">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
          {/* ── copy: all slides overlap in one grid cell, so height never jumps */}
          <div className="order-2 grid lg:order-1 lg:col-span-5">
            {slides.map((s, i) => (
              <div
                key={s.id}
                id={`hero-panel-${i}`}
                role="tabpanel"
                aria-labelledby={`hero-tab-${i}`}
                aria-hidden={i !== index}
                inert={i !== index}
                data-active={i === index}
                className="hero-copy [grid-area:1/1] self-center"
              >
                {s.kicker && (
                  <Link href={`/tag/${s.kicker.slug}/`} className="kicker-pill">
                    <span aria-hidden className="size-1.5 rounded-full bg-hi" />
                    {s.kicker.name}
                  </Link>
                )}
                <h2 className="mt-5 font-display text-[2.15rem] font-semibold leading-[1.04] tracking-[-0.03em] text-ink sm:text-5xl xl:text-[3.5rem]">
                  <Link href={`/${s.slug}/`} className="hover:text-accent-text">
                    {s.title}
                  </Link>
                </h2>
                <p className="clamp-3 mt-5 max-w-xl text-[1.06rem] leading-relaxed text-ink-2">{s.excerpt}</p>
                <p className="mt-5 text-sm text-muted">
                  {s.author && <span className="font-semibold text-ink">{s.author}</span>}
                  {s.author && <span aria-hidden> · </span>}
                  {s.date}
                  {s.reading && (
                    <>
                      <span aria-hidden> · </span>
                      {s.reading}
                    </>
                  )}
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link href={`/${s.slug}/`} className="btn btn-gold px-6 py-3.5 text-[0.95rem]">
                    Read the story
                    <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* ── art */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <div className="hero-frame">
              {slides.map((s, i) => (
                <div key={s.id} data-active={i === index} aria-hidden={i !== index} className="hero-img absolute inset-0">
                  {/* Shared with the same post's hero image on the article page (see [slug]/page.tsx) — when the
                      destination is already prefetched, the browser morphs this thumbnail into that hero on click. */}
                  <ViewTransition name={`post-${s.id}`}>
                    <Cover src={s.image} alt={i === index ? s.title : ""} priority={i === 0} sizes="(min-width:1024px) 58vw, 100vw" />
                  </ViewTransition>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── story rail */}
        {slides.length > 1 && (
          <div className="mt-8 lg:mt-12">
            <div className="mb-3.5 flex items-center justify-between gap-3">
              <p className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-muted">
                Top stories <span className="text-accent-text">{index + 1}</span> / {slides.length}
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => go(index - 1)}
                  aria-label="Previous story"
                  className="inline-flex size-8 items-center justify-center rounded-full border border-line text-ink-2 transition-colors hover:border-hi hover:text-accent-text"
                >
                  <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => go(index + 1)}
                  aria-label="Next story"
                  className="inline-flex size-8 items-center justify-center rounded-full border border-line text-ink-2 transition-colors hover:border-hi hover:text-accent-text"
                >
                  <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-pressed={!playing}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-semibold text-ink-2 transition-colors hover:border-hi hover:text-accent-text"
                >
                  {playing ? (
                    <svg className="size-3" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                      <rect x="6" y="5" width="4" height="14" rx="1" />
                      <rect x="14" y="5" width="4" height="14" rx="1" />
                    </svg>
                  ) : (
                    <svg className="size-3" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  )}
                  {playing ? "Pause" : "Play"}
                </button>
              </div>
            </div>

            <div ref={tablistRef} role="tablist" aria-label="Choose a story" onKeyDown={onKeyDown} className="sidebar-scroll -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pr-6 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 sm:pr-8 lg:mx-0 lg:scroll-px-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
              {slides.map((s, i) => {
                const active = i === index;
                return (
                  <button
                    key={s.id}
                    ref={(el) => {
                      tabs.current[i] = el;
                    }}
                    id={`hero-tab-${i}`}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    aria-controls={`hero-panel-${i}`}
                    tabIndex={active ? 0 : -1}
                    onClick={() => go(i)}
                    className="hero-tab min-w-[15rem] sm:min-w-[16rem] snap-start lg:min-w-0"
                  >
                    <span className="flex items-start gap-2.5">
                      <span className="relative aspect-video w-[4.6rem] shrink-0 overflow-hidden rounded-md bg-surface-2">
                        <Cover src={s.image} alt="" sizes="80px" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[0.65rem] font-bold uppercase tracking-[0.14em] text-accent-text">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="clamp-2 mt-0.5 text-[0.83rem] font-semibold leading-snug text-ink">{s.title}</span>
                      </span>
                    </span>
                    <span className="mt-3 block h-[2.5px] overflow-hidden rounded-full bg-line/70">
                      {active ? (
                        <span
                          key={index}
                          className="hero-progress"
                          data-static={!playing || slides.length < 2 ? "true" : undefined}
                          style={{ ["--hero-ms" as string]: `${SLIDE_MS}ms`, animationPlayState: running ? "running" : "paused" }}
                          onAnimationEnd={() => go(index + 1)}
                        />
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
