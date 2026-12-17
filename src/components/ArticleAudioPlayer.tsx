"use client";

import { useEffect, useRef, useState } from "react";

const SPEEDS = [1, 1.25, 1.5, 2] as const;

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function ArticleAudioPlayer({
  slug,
  readingTime,
}: {
  slug: string;
  readingTime?: number;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "playing" | "paused" | "error">("idle");
  const [speedIndex, setSpeedIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const speed = SPEEDS[speedIndex];
  const src = `/api/tts/${encodeURIComponent(slug)}/`;

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (audio) {
        audio.pause();
      }
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  async function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;

    if (status === "playing") {
      audio.pause();
      setStatus("paused");
      return;
    }

    try {
      setStatus("loading");
      if (!audio.src) {
        audio.src = src;
      }
      audio.playbackRate = speed;
      await audio.play();
      setStatus("playing");
    } catch {
      setStatus("error");
    }
  }

  function seekTo(time: number) {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(duration) || duration <= 0) return;
    const clamped = Math.max(0, Math.min(duration, time));
    audio.currentTime = clamped;
    setCurrentTime(clamped);
  }

  function cycleSpeed() {
    setSpeedIndex((i) => (i + 1) % SPEEDS.length);
  }

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="mb-7 rounded-2xl border border-line bg-surface px-4 py-3 font-sans" role="region" aria-label="Listen to article">
      <audio
        ref={audioRef}
        preload="none"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onWaiting={() => setStatus((s) => (s === "playing" ? "loading" : s))}
        onPlaying={() => setStatus("playing")}
        onPause={() => setStatus((s) => (s === "idle" || s === "error" ? s : "paused"))}
        onEnded={() => {
          setStatus("idle");
          setCurrentTime(0);
        }}
        onError={() => setStatus("error")}
      />

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={status === "playing" ? "Pause audio" : "Listen to article"}
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent transition-transform hover:scale-105"
        >
          {status === "loading" ? (
            <svg className="size-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
              <path d="M12 3a9 9 0 1 0 9 9" strokeLinecap="round" />
            </svg>
          ) : status === "playing" ? (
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
              {status === "loading"
                ? "Preparing audio…"
                : status === "error"
                  ? "Audio unavailable — tap to retry"
                  : status === "playing"
                    ? "Listening"
                    : status === "paused"
                      ? "Paused"
                      : "Listen to this article"}
            </span>
            <span className="text-muted tabular-nums">
              {duration > 0
                ? `${formatTime(currentTime)} / ${formatTime(duration)}`
                : Number.isFinite(readingTime)
                  ? `~${Math.max(1, Math.round(readingTime!))} min`
                  : "Audio"}
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.5}
            value={duration > 0 ? currentTime : 0}
            disabled={duration <= 0}
            onChange={(e) => seekTo(Number(e.target.value))}
            aria-label="Audio progress"
            className="mt-1.5 block h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line accent-[var(--accent-text)] disabled:cursor-default"
            style={{
              background: duration > 0 ? `linear-gradient(90deg, var(--accent-text) ${progressPct}%, var(--line) ${progressPct}%)` : undefined,
            }}
          />
        </div>

        <div className="flex items-center gap-1.5">
          {duration > 0 && (
            <>
              <button
                type="button"
                onClick={() => seekTo(currentTime - 15)}
                aria-label="Rewind 15 seconds"
                className="inline-flex h-7 items-center rounded-full border border-line px-2 text-[0.7rem] font-semibold tabular-nums text-ink-2 hover:border-hi hover:text-ink"
              >
                -15s
              </button>
              <button
                type="button"
                onClick={() => seekTo(currentTime + 15)}
                aria-label="Forward 15 seconds"
                className="inline-flex h-7 items-center rounded-full border border-line px-2 text-[0.7rem] font-semibold tabular-nums text-ink-2 hover:border-hi hover:text-ink"
              >
                +15s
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
