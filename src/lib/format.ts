// Ghost stores publish times in the site timezone (America/New_York); keep displayed dates consistent with that.
const TZ = "America/New_York";

const short = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: TZ });
const long = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: TZ });

export const formatDate = (iso: string) => short.format(new Date(iso));
export const formatDateLong = (iso: string) => long.format(new Date(iso));

export function readingLabel(minutes: number): string {
  return `${Math.max(1, Math.round(minutes))} min read`;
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
