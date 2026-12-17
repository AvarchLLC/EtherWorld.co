// Ghost stores publish times in the site timezone (America/New_York); keep displayed dates consistent with that.
const TZ = "America/New_York";

const short = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: TZ });
const long = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: TZ });

export const formatDate = (iso: string) => short.format(new Date(iso));
export const formatDateLong = (iso: string) => long.format(new Date(iso));

export function readingLabel(minutes: number): string {
  return `${Math.max(1, Math.round(minutes))} min read`;
}

/** Strip trailing ENS handle parentheticals like "(name.eth)" for compact card bylines. */
export function shortAuthorName(name: string): string {
  return name.replace(/\s*\([^)]*\.eth\)\s*$/i, "").trim();
}

export function compactNumber(n: number): string {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

/** "EtherWorld Weekly - Edition 382" -> { number: "382", cleanTitle: "This week in Ethereum" }. Null for non-Weekly titles. */
export function parseWeeklyEdition(title: string): { number: string; cleanTitle: string } | null {
  const m = /edition\s+(\d+)/i.exec(title);
  if (!m) return null;
  return { number: m[1], cleanTitle: title.replace(/^EtherWorld Weekly\s*-\s*/i, "").trim() };
}

/** "2 days ago", "5 hours ago", "just now" — relative to now, in the visitor's local clock. */
export function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.round(diffMs / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  const months = Math.round(days / 30);
  if (months < 12) return `${months} month${months === 1 ? "" : "s"} ago`;
  const years = Math.round(months / 12);
  return `${years} year${years === 1 ? "" : "s"} ago`;
}

/** "$2,742.43" */
export function formatUsd(n: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
}
