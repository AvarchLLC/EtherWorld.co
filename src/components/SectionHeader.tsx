import { SmartLink } from "./SmartLink";

type Props = { title: string; eyebrow?: string; href?: string; linkLabel?: string; tone?: "paper" | "band" };

export function SectionHeader({ title, eyebrow, href, linkLabel = "View all", tone = "paper" }: Props) {
  const band = tone === "band";
  return (
    <div className="mb-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          {eyebrow && (
            <p className={`flex items-center gap-2.5 text-[0.7rem] font-bold uppercase tracking-[0.16em] ${band ? "text-[#e6c08a]" : "text-accent-text"}`}>
              <span aria-hidden className={`h-px w-6 ${band ? "bg-[#e6c08a]" : "bg-hi"}`} />
              {eyebrow}
            </p>
          )}
          <h2 className={`mt-2 font-display text-[1.9rem] font-semibold leading-none tracking-[-0.025em] md:text-[2.4rem] ${band ? "text-white" : "text-ink"}`}>{title}</h2>
        </div>
        {href && (
          <SmartLink
            href={href}
            className={`group inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-[0.82rem] font-semibold transition-colors ${
              band ? "border-white/25 text-white hover:border-[#e6c08a] hover:text-[#e6c08a]" : "border-line text-ink-2 hover:border-hi hover:text-accent-text"
            }`}
          >
            {linkLabel}
            <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
          </SmartLink>
        )}
      </div>
      <div className={`mt-5 h-px ${band ? "bg-white/15" : "rule-gold"}`} />
    </div>
  );
}
