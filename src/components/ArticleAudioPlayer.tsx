"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

const SPEEDS = [1, 1.25, 1.5, 2] as const;

function splitIntoChunks(text: string, maxLen = 220): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const sentences = clean.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g) ?? [clean];
  const chunks: string[] = [];
  let current = "";
  for (const s of sentences) {
    const part = s.trim();
    if (!part) continue;
    if (current && current.length + 1 + part.length > maxLen) {
      chunks.push(current);
      current = part;
    } else {
      current = current ? `${current} ${part}` : part;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function extractArticleChunks(targetId: string, title: string): string[] {
  const root = document.getElementById(targetId);
  if (!root) return [];

  const chunks: string[] = [...splitIntoChunks(title)];
  const blocks = root.querySelectorAll("h2, h3, h4, p, li, blockquote");
  blocks.forEach((el) => {
    if (el.closest("pre, code, .kg-embed-card, script, style")) return;
    // Avoid double-reading <p> inside <li> or <blockquote>
    if (el.tagName === "P" && el.closest("li, blockquote")) return;
    const text = el.textContent?.trim();
    if (!text) return;
    chunks.push(...splitIntoChunks(text));
  });
  return chunks;
}

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => v.lang.startsWith("en") && /natural|enhanced|samantha|daniel|google/i.test(v.name)) ??
    voices.find((v) => v.lang.startsWith("en")) ??
    voices[0]
  );
}

const subscribeNoop = () => () => {};
const getSpeechSupported = () => typeof window !== "undefined" && "speechSynthesis" in window;
const getSpeechServer = () => false;

export function ArticleAudioPlayer({
  title,
  readingTime,
  targetId = "article-body",
}: {
  title: string;
  readingTime?: number;
  targetId?: string;
}) {
  const supported = useSyncExternalStore(subscribeNoop, getSpeechSupported, getSpeechServer);
  const [status, setStatus] = useState<"idle" | "playing" | "paused">("idle");
  const [speedIndex, setSpeedIndex] = useState(0);
  const [chunkIndex, setChunkIndex] = useState(0);
  const [totalChunks, setTotalChunks] = useState(0);

  const chunksRef = useRef<string[]>([]);
  const indexRef = useRef(0);
  const speedRef = useRef<number>(SPEEDS[0]);
  const cancelledRef = useRef(false);

  const speed = SPEEDS[speedIndex];

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakFrom = useCallback((startIdx: number) => {
    const synth = window.speechSynthesis;
    const chunks = chunksRef.current;
    if (startIdx >= chunks.length) {
      setStatus("idle");
      setChunkIndex(0);
      indexRef.current = 0;
      return;
    }

    cancelledRef.current = false;
    synth.cancel();

    const speakNext = (idx: number) => {
      if (cancelledRef.current || idx >= chunksRef.current.length) {
        if (!cancelledRef.current) {
          setStatus("idle");
          setChunkIndex(0);
          indexRef.current = 0;
        }
        return;
      }

      indexRef.current = idx;
      setChunkIndex(idx);

      const utt = new SpeechSynthesisUtterance(chunksRef.current[idx]);
      const voice = pickEnglishVoice();
      if (voice) utt.voice = voice;
      utt.rate = speedRef.current;
      utt.onend = () => {
        if (!cancelledRef.current) speakNext(idx + 1);
      };
      utt.onerror = () => {
        if (!cancelledRef.current) setStatus("idle");
      };
      synth.speak(utt);
    };

    setStatus("playing");
    speakNext(startIdx);
  }, []);

  function togglePlay() {
    const synth = window.speechSynthesis;
    if (status === "playing") {
      cancelledRef.current = true;
      synth.cancel();
      setStatus("paused");
      return;
    }

    if (chunksRef.current.length === 0) {
      chunksRef.current = extractArticleChunks(targetId, title);
      setTotalChunks(chunksRef.current.length);
    }
    if (chunksRef.current.length === 0) return;

    speakFrom(status === "paused" ? indexRef.current : 0);
  }

  function stop() {
    cancelledRef.current = true;
    window.speechSynthesis.cancel();
    setStatus("idle");
    setChunkIndex(0);
    indexRef.current = 0;
  }

  function cycleSpeed() {
    const nextIdx = (speedIndex + 1) % SPEEDS.length;
    setSpeedIndex(nextIdx);
    speedRef.current = SPEEDS[nextIdx];
    if (status === "playing") {
      speakFrom(indexRef.current);
    }
  }

  function step(delta: number) {
    if (chunksRef.current.length === 0) return;
    const next = Math.max(0, Math.min(chunksRef.current.length - 1, indexRef.current + delta));
    indexRef.current = next;
    setChunkIndex(next);
    if (status === "playing") {
      speakFrom(next);
    }
  }

  if (!supported) return null;

  const progress = totalChunks > 0 && status !== "idle" ? Math.round(((chunkIndex + 1) / totalChunks) * 100) : 0;

  return (
    <div className="mb-7 rounded-2xl border border-line bg-surface px-4 py-3 font-sans" role="region" aria-label="Listen to article">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={status === "playing" ? "Pause audio" : "Listen to article"}
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent transition-transform hover:scale-105"
        >
          {status === "playing" ? (
            <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          ) : (
            <svg className="ml-0.5 size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-ink">
              {status === "playing" ? "Listening…" : status === "paused" ? "Paused" : "Listen to this article"}
            </span>
            <span className="text-muted tabular-nums">
              {status !== "idle" && totalChunks > 0
                ? `${progress}%`
                : Number.isFinite(readingTime)
                  ? `~${Math.max(1, Math.round(readingTime!))} min`
                  : "Audio"}
            </span>
          </div>
          <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-accent-text transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {status !== "idle" && (
            <>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous paragraph"
                className="inline-flex size-7 items-center justify-center rounded-full border border-line text-xs text-ink-2 hover:border-hi hover:text-ink"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next paragraph"
                className="inline-flex size-7 items-center justify-center rounded-full border border-line text-xs text-ink-2 hover:border-hi hover:text-ink"
              >
                ›
              </button>
              <button
                type="button"
                onClick={stop}
                aria-label="Stop audio"
                className="inline-flex h-7 items-center rounded-full border border-line px-2.5 text-[0.72rem] font-semibold text-ink-2 hover:border-hi hover:text-ink"
              >
                Stop
              </button>
            </>
          )}
          <button
            type="button"
            onClick={cycleSpeed}
            aria-label="Playback speed"
            className="inline-flex h-7 min-w-[2.75rem] items-center justify-center rounded-full border border-line px-2.5 text-[0.72rem] font-bold tabular-nums text-accent-text hover:border-hi"
          >
            {speed}×
          </button>
        </div>
      </div>
    </div>
  );
}
