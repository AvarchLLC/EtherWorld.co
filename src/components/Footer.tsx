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
    <footer className="mt-24">
      <section className="bg-band text-white">
        <div className="page-container grid gap-8 py-14 md:grid-cols-2 md:items-center md:py-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/70">The EtherWorld newsletter</p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-balance md:text-5xl">
              Ethereum, without the noise.
            </h2>
            <p className="mt-4 max-w-md text-lg text-white/80">
              Protocol calls, EIP changes and the stories that matter — one digest every week.
            </p>
          </div>
          <NewsletterForm tone="band" className="md:pl-8" />
        </div>
      </section>

      <div className="bg-band-2 text-white/80">
        <div className="page-container py-14">
          <div className="grid gap-10 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
            <div>
              <Logo tone="light" />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">
                Independent Ethereum media since 2017 — news, technology, ecosystem projects, All Core Devs summaries and EIP explainers.
              </p>
              <div className="mt-5 flex gap-2">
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
                    className="rounded-full border border-white/20 px-3 py-1.5 text-xs font-semibold text-white/80 transition-colors hover:border-white hover:text-white"
                  >
                    {label}
                  </a>
                ))}
              </div>
            </div>

            {columns.map((col) => (
              <nav key={col.label} aria-label={col.label}>
                <h3 className="font-sans text-xs font-bold uppercase tracking-[0.12em] text-white">{col.label}</h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {col.children.map((c) => (
                    <li key={c.url + c.label}>
                      <SmartLink href={c.url} className="transition-colors hover:text-white">
                        {c.label}
                      </SmartLink>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          <div className="mt-12 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} EtherWorld.co — Content is for information only and is not financial advice.</p>
            <p className="flex gap-4">
              <Link href="/disclaimer/" className="hover:text-white">Disclaimer</Link>
              <Link href="/privacy-policy/" className="hover:text-white">Privacy</Link>
              <Link href="/rss/" className="hover:text-white">RSS</Link>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
