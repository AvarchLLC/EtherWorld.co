"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { NavGroup } from "@/lib/types";
import { SmartLink } from "./SmartLink";

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      className={`size-3 opacity-60 transition-transform ${open ? "rotate-180" : ""}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      aria-hidden
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function Dropdown({
  group,
  align = "left",
  open,
  onOpen,
  onScheduleClose,
  onClose,
}: {
  group: NavGroup;
  align?: "left" | "right";
  open: boolean;
  onOpen: () => void;
  onScheduleClose: () => void;
  onClose: () => void;
}) {
  const wide = group.children.length > 8;

  return (
    <div
      className="relative"
      onMouseEnter={onOpen}
      onMouseLeave={onScheduleClose}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onClose();
      }}
    >
      {group.url ? (
        <SmartLink
          href={group.url}
          onClick={onClose}
          aria-expanded={open}
          className={`flex items-center gap-1 rounded-full px-3.5 py-2 text-[0.93rem] font-semibold transition-colors hover:bg-surface hover:text-accent-text ${
            open ? "bg-surface text-accent-text" : "text-ink-2"
          }`}
        >
          {group.label}
          <Chevron open={open} />
        </SmartLink>
      ) : (
        <button
          type="button"
          onClick={() => (open ? onClose() : onOpen())}
          aria-expanded={open}
          className={`flex items-center gap-1 rounded-full px-3.5 py-2 text-[0.93rem] font-semibold transition-colors hover:bg-surface hover:text-accent-text ${
            open ? "bg-surface text-accent-text" : "text-ink-2"
          }`}
        >
          {group.label}
          <Chevron open={open} />
        </button>
      )}

      {open && (
        <div
          className={`absolute top-full z-50 pt-2 ${align === "right" ? "right-0" : "left-0"}`}
          onMouseEnter={onOpen}
        >
          <ul
            className={`grid gap-x-2 rounded-2xl border border-line bg-surface p-2 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.55)] ring-1 ring-hi/10 ${
              wide ? "w-[26rem] grid-cols-2" : "w-56"
            }`}
          >
            {group.children.map((c) => (
              <li key={c.url + c.label}>
                <SmartLink
                  href={c.url}
                  onClick={onClose}
                  className="block rounded-lg px-3 py-2 text-[0.92rem] text-ink-2 transition-colors hover:bg-surface-2 hover:text-accent-text"
                >
                  {c.label}
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function HeaderNav({ dropdowns, more }: { dropdowns: NavGroup[]; more: NavGroup }) {
  const pathname = usePathname();
  const [menu, setMenu] = useState<{ label: string; pathname: string } | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openLabel = menu && menu.pathname === pathname ? menu.label : null;

  const clearTimer = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const open = (label: string) => {
    clearTimer();
    setMenu({ label, pathname });
  };

  const scheduleClose = () => {
    clearTimer();
    closeTimer.current = setTimeout(() => setMenu(null), 120);
  };

  const close = () => {
    clearTimer();
    setMenu(null);
  };

  useEffect(() => {
    if (!openLabel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openLabel]);

  return (
    <nav aria-label="Primary" className="ml-2 hidden items-center lg:flex">
      {dropdowns.map((g) => (
        <Dropdown
          key={g.label}
          group={g}
          open={openLabel === g.label}
          onOpen={() => open(g.label)}
          onScheduleClose={scheduleClose}
          onClose={close}
        />
      ))}
      {more.children.length > 0 && (
        <Dropdown
          group={more}
          align="right"
          open={openLabel === more.label}
          onOpen={() => open(more.label)}
          onScheduleClose={scheduleClose}
          onClose={close}
        />
      )}
    </nav>
  );
}
