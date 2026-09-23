import type { Metadata } from "next";
import { EipCard } from "@/components/EipCards";
import { EmptyState } from "@/components/EmptyState";
import { StoryCard } from "@/components/Stories";
import { getEipMeta } from "@/lib/eip";
import { parseEipQuery } from "@/lib/eip-shared";
import { getTags, searchPosts } from "@/lib/ghost";

export const metadata: Metadata = { title: "Search", robots: { index: false, follow: true } };

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export default async function SearchPage({ searchParams }: Props) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim().slice(0, 100) ?? "";
  const eipRef = q ? parseEipQuery(q) : null;

  const [posts, eip] = await Promise.all([q ? searchPosts(q, 24) : Promise.resolve([]), eipRef ? getEipMeta(eipRef) : Promise.resolve(null)]);
  const noResults = q.length > 0 && posts.length === 0 && !eip;
  const topics = noResults ? (await getTags()).slice(0, 10) : [];

  return (
    <div className="glow-top page-container py-14 md:py-20">
      <header className="mb-12 max-w-3xl border-b border-line pb-8">
        <p className="kicker">Search</p>
        <form action="/search/" role="search" className="mt-3 flex items-center gap-3">
          <input
            type="search"
            name="q"
            defaultValue={q}
            autoFocus={!q}
            placeholder="Search stories, or jump to an EIP (try “7702”)…"
            className="h-14 w-full rounded-full border border-line bg-paper px-6 font-display text-xl text-ink placeholder:text-muted focus:border-accent-text focus:outline-none"
          />
          <button type="submit" className="btn btn-primary h-14 px-7 text-base">
            Search
          </button>
        </form>
        {q && (
          <p className="mt-4 text-sm font-semibold text-muted">
            {posts.length === 0 && !eip ? "No stories match" : `${posts.length}${posts.length === 24 ? "+" : ""} results for`} “{q}”
          </p>
        )}
      </header>

      {eip && (
        <div className="mb-12 max-w-md">
          <p className="mb-3 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-accent-text">Standard</p>
          <EipCard eip={eip} />
        </div>
      )}

      {posts.length > 0 && (
        <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <StoryCard key={p.id} post={p} />
          ))}
        </div>
      )}

      {noResults && (
        <EmptyState
          title={`Nothing found for "${q}"`}
          message="Try a different word, check the spelling, or jump to an EIP by number (like “7702”)."
          actions={[{ label: "Browse latest news", href: "/tag/news/", primary: true }]}
          topics={topics}
        />
      )}
    </div>
  );
}
