import { getSettings, groupNavigation } from "@/lib/ghost";
import type { NavGroup } from "@/lib/types";
import { Logo } from "./Logo";
import { MemberButton } from "./MemberButton";
import { MobileNav } from "./MobileNav";
import { SearchDialog } from "./SearchDialog";
import { SmartLink } from "./SmartLink";
import { ThemeToggle } from "./ThemeToggle";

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
      <SmartLink href={href} className="flex items-center gap-1 rounded-full px-3.5 py-2 text-[0.93rem] font-semibold text-ink-2 transition-colors hover:bg-surface hover:text-accent-text">
        {group.label}
        <Chevron />
      </SmartLink>
      <div
        className={`invisible absolute top-full z-50 pt-2 opacity-0 transition-all duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100 ${
          align === "right" ? "right-0" : "left-0"
        }`}
      >
        <ul className={`grid gap-x-2 rounded-2xl border border-line bg-surface p-2 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.55)] ring-1 ring-hi/10 ${wide ? "w-[26rem] grid-cols-2" : "w-56"}`}>
          {group.children.map((c) => (
            <li key={c.url + c.label}>
              <SmartLink href={c.url} className="block rounded-lg px-3 py-2 text-[0.92rem] text-ink-2 transition-colors hover:bg-surface-2 hover:text-accent-text">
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
      <header className="sticky top-0 z-40 border-b border-line bg-paper/80 backdrop-blur-xl supports-[backdrop-filter]:bg-paper/70">
        <div className="page-container flex h-[4.25rem] items-center gap-6">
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
