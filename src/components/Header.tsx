import { getSettings, groupNavigation } from "@/lib/ghost";
import type { NavGroup } from "@/lib/types";
import { HeaderNav } from "./HeaderNav";
import { Logo } from "./Logo";
import { MemberButton } from "./MemberButton";
import { MobileNav } from "./MobileNav";
import { SearchDialog } from "./SearchDialog";
import { ThemeToggle } from "./ThemeToggle";

export async function Header() {
  const settings = await getSettings();
  const groups = groupNavigation(settings.navigation).filter((g) => g.label.toLowerCase() !== "home");

  const dropdowns = groups.filter((g) => g.children.length > 0);
  const leaves = groups.filter((g) => g.children.length === 0 && g.url);
  // Stories / Jobs / Press Release / Events collapse into "More" so the bar stays uncluttered.
  const more: NavGroup = { label: "More", url: null, children: leaves.map((l) => ({ label: l.label, url: l.url! })) };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-xl supports-[backdrop-filter]:bg-paper/92">
        <div className="page-container flex h-[4.25rem] items-center gap-6">
          <Logo />

          <HeaderNav dropdowns={dropdowns} more={more} />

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
