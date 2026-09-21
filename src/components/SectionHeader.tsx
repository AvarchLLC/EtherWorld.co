import Link from "next/link";

type Props = { title: string; eyebrow?: string; href?: string; linkLabel?: string; tone?: "paper" | "band" };

export function SectionHeader({ title, eyebrow, href, linkLabel = "View all", tone = "paper" }: Props) {
  const band = tone === "band";
  return (
    <div className={`mb-7 flex items-end justify-between gap-4 border-b pb-3 ${band ? "border-white/25" : "border-ink"}`}>
      <div>
        {eyebrow && <p className={`text-xs font-bold uppercase tracking-[0.12em] ${band ? "text-white/70" : "text-accent-text"}`}>{eyebrow}</p>}
        <h2 className={`font-display text-2xl font-semibold tracking-tight md:text-[1.9rem] ${band ? "text-white" : "text-ink"}`}>{title}</h2>
      </div>
      {href && (
        <Link href={href} className={`shrink-0 text-sm font-semibold hover:underline ${band ? "text-white" : "text-accent-text"}`}>
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}
