import { getSettings, groupNavigation } from "@/lib/ghost";
import type { NavGroup } from "@/lib/types";
import { Logo } from "./Logo";
import { MemberButton } from "./MemberButton";
import { MobileNav } from "./MobileNav";
import { SearchDialog } from "./SearchDialog";
import { SmartLink } from "./SmartLink";
import { ThemeToggle } from "./ThemeToggle";
import Link from "next/link";

const today = () =>
  new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" }).format(new Date());

function Chevron() {
  return (
    <svg className="size-3 opacity-60 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function Dropdown({ group, align = "left" }: { group: NavGroup; align?: "left" | "right" }) {
  const wide = group.children.length > 8;
  // A parent like "News" links to its first child ("All News") so the label itself is clickable.
  const href = group.url ?? group.children[0]?.url ?? "/";
  return (
    <div className="group relative">
      <SmartLink href={href} className="flex items-center gap-1 rounded-full px-3 py-2 text-[0.92rem] font-semibold text-ink-2 transition-colors hover:text-accent-text">
        {group.label}
        <Chevron />
      </SmartLink>
      <div
        className={`invisible absolute top-full z-50 pt-2 opacity-0 transition-all duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100 ${
          align === "right" ? "right-0" : "left-0"
        }`}
      >
        <ul className={`grid gap-x-2 rounded-xl border border-line bg-paper p-2 shadow-[0_18px_40px_-12px_rgb(0_0_0/0.25)] ${wide ? "w-[26rem] grid-cols-2" : "w-56"}`}>
          {group.children.map((c) => (
            <li key={c.url + c.label}>
              <SmartLink href={c.url} className="block rounded-lg px-3 py-2 text-[0.92rem] text-ink-2 transition-colors hover:bg-accent-soft hover:text-accent-text">
                {c.label}
              </SmartLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export async function Header() {
  const settings = await getSettings();
  const groups = groupNavigation(settings.navigation).filter((g) => g.label.toLowerCase() !== "home");

  const dropdowns = groups.filter((g) => g.children.length > 0);
  const leaves = groups.filter((g) => g.children.length === 0 && g.url);
  // Stories / Jobs / Press Release / Events collapse into "More" so the bar stays uncluttered.
  const more: NavGroup = { label: "More", url: null, children: leaves.map((l) => ({ label: l.label, url: l.url! })) };

  return (
    <>
      <div className="hidden border-b border-line bg-surface/60 md:block">
        <div className="page-container flex h-9 items-center justify-between text-xs text-muted">
          <span>{today()}</span>
          <span className="hidden lg:inline">Independent Ethereum media since 2017</span>
          <span className="flex items-center gap-4 font-semibold">
            <Link href="/tag/weekly/" className="hover:text-accent-text">EtherWorld Weekly</Link>
            <Link href="/tag/acd/" className="hover:text-accent-text">All Core Devs</Link>
            <a href="https://eipsinsight.com" target="_blank" rel="noopener noreferrer" className="hover:text-accent-text">EIPsInsight ↗</a>
          </span>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-md supports-[backdrop-filter]:bg-paper/75">
        <div className="page-container flex h-16 items-center gap-5">
          <Logo />

          <nav aria-label="Primary" className="ml-2 hidden items-center lg:flex">
            {dropdowns.map((g) => (
              <Dropdown key={g.label} group={g} />
            ))}
            {more.children.length > 0 && <Dropdown group={more} align="right" />}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <SearchDialog />
            <ThemeToggle />
            <MemberButton />
            <MobileNav groups={[...dropdowns, ...leaves]} />
          </div>
        </div>
      </header>
    </>
  );
}
