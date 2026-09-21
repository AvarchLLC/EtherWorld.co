import Link from "next/link";
import { getSettings, groupNavigation } from "@/lib/ghost";
import { SOCIAL } from "@/lib/site";
import { Logo } from "./Logo";
import { NewsletterForm } from "./NewsletterForm";
import { SmartLink } from "./SmartLink";

export async function Footer() {
  const settings = await getSettings();
  const columns = groupNavigation(settings.secondary_navigation).filter((g) => g.children.length > 0);

  return (
    <footer className="mt-28 border-t border-line bg-surface">
      {/* Newsletter card floats over the seam between page and footer */}
      <div className="page-container">
        <section className="weekly-band relative -mt-16 overflow-hidden rounded-3xl px-6 py-12 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.6)] ring-1 ring-white/10 sm:px-12 md:py-16">
          <span aria-hidden className="numeral pointer-events-none absolute -right-6 -top-10 hidden text-[15rem] opacity-25 md:block">Ξ</span>
          <div className="relative grid gap-8 md:grid-cols-2 md:items-center md:gap-14">
            <div>
              <p className="flex items-center gap-2.5 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-[#e6c08a]">
                <span aria-hidden className="h-px w-6 bg-[#e6c08a]" />
                The EtherWorld newsletter
              </p>
              <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.025em] text-white md:text-5xl">Ethereum, without the noise.</h2>
              <p className="mt-4 max-w-md text-lg leading-relaxed text-white/75">Protocol calls, EIP changes and the stories that matter — one digest every week.</p>
            </div>
            <NewsletterForm tone="band" />
          </div>
        </section>
      </div>

      <div className="page-container py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-ink-2">
              Independent Ethereum media since 2017 — news, technology, ecosystem projects, All Core Devs summaries and EIP explainers.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {[
                ["X / Twitter", SOCIAL.twitter],
                ["YouTube", SOCIAL.youtube],
                ["LinkedIn", SOCIAL.linkedin],
              ].map(([label, href]) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-line px-3.5 py-1.5 text-xs font-semibold text-ink-2 transition-colors hover:border-hi hover:text-accent-text"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>

          {columns.map((col) => (
            <nav key={col.label} aria-label={col.label}>
              <h3 className="font-sans text-[0.7rem] font-bold uppercase tracking-[0.14em] text-accent-text">{col.label}</h3>
              <ul className="mt-5 space-y-3 text-sm">
                {col.children.map((c) => (
                  <li key={c.url + c.label}>
                    <SmartLink href={c.url} className="text-ink-2 transition-colors hover:text-accent-text">
                      {c.label}
                    </SmartLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} EtherWorld.co — Content is for information only and is not financial advice.</p>
          <p className="flex gap-5">
            <Link href="/disclaimer/" className="hover:text-accent-text">Disclaimer</Link>
            <Link href="/privacy-policy/" className="hover:text-accent-text">Privacy</Link>
            <Link href="/rss/" className="hover:text-accent-text">RSS</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
