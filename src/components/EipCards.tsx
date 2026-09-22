import { eipInsightUrl, eipLabel, type EipMeta } from "@/lib/eip";

// Status → hue. Chips mix the hue with the ink colour so they stay legible in both themes.
const STATUS_HUE: Record<string, string> = {
  final: "#1f8a4c",
  living: "#7c4dbd",
  "last call": "#b7791f",
  review: "#b7791f",
  draft: "#3d6fd6",
  stagnant: "#7a6d70",
  withdrawn: "#7a6d70",
};

export function EipCard({ eip }: { eip: EipMeta }) {
  const hue = STATUS_HUE[eip.status.toLowerCase()] ?? "#7a6d70";
  const year = eip.created?.slice(0, 4);

  return (
    <a
      href={eipInsightUrl(eip)}
      target="_blank"
      rel="noopener noreferrer"
      className="surface-card group flex flex-col p-5 font-sans"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[0.95rem] font-bold tracking-tight text-accent-text">{eipLabel(eip)}</span>
        <span
          className="rounded-full px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-wider"
          style={{
            background: `color-mix(in srgb, ${hue} 16%, transparent)`,
            color: `color-mix(in srgb, ${hue} 82%, var(--ink))`,
          }}
        >
          {eip.status}
        </span>
      </div>
      <h3 className="mt-3 font-display text-[1.15rem] font-semibold leading-snug text-ink group-hover:text-accent-text">{eip.title}</h3>
      {eip.description && <p className="clamp-2 mt-1.5 text-[0.88rem] leading-relaxed text-ink-2">{eip.description}</p>}
      <p className="mt-4 flex items-center justify-between text-xs text-muted">
        <span>{[eip.category ?? eip.type, year].filter(Boolean).join(" · ")}</span>
        <span className="font-semibold text-accent-text">EIPsInsight →</span>
      </p>
    </a>
  );
}

type EipPanelProps = {
  eips: EipMeta[];
  id?: string;
  heading?: string;
  caption?: string;
  className?: string;
};

export function EipPanel({
  eips,
  id = "eip-panel",
  heading = "Standards in this story",
  caption = "Live from ethereum/EIPs · linked to EIPsInsight",
  className = "mx-auto mt-14 max-w-[52rem]",
}: EipPanelProps) {
  if (eips.length === 0) return null;
  return (
    <section aria-labelledby={id} className={className}>
      <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-line pb-3">
        <h2 id={id} className="font-display text-xl font-semibold text-ink">
          {heading}
        </h2>
        <span className="text-xs text-muted">{caption}</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {eips.map((e) => (
          <EipCard key={`${e.kind}-${e.number}`} eip={e} />
        ))}
      </div>
    </section>
  );
}
