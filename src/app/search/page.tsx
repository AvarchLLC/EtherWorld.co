import type { Metadata } from "next";
import { StoryCard } from "@/components/Stories";
import { searchPosts } from "@/lib/ghost";

export const metadata: Metadata = { title: "Search", robots: { index: false, follow: true } };

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export default async function SearchPage({ searchParams }: Props) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim().slice(0, 100) ?? "";
  const posts = q ? await searchPosts(q, 24) : [];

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
            placeholder="Search stories…"
            className="h-14 w-full rounded-full border border-line bg-paper px-6 font-display text-xl text-ink placeholder:text-muted focus:border-accent-text focus:outline-none"
          />
          <button type="submit" className="btn btn-primary h-14 px-7 text-base">
            Search
          </button>
        </form>
        {q && (
          <p className="mt-4 text-sm font-semibold text-muted">
            {posts.length === 0 ? "No stories match" : `${posts.length}${posts.length === 24 ? "+" : ""} results for`} “{q}”
          </p>
        )}
      </header>
      {posts.length > 0 && (
        <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <StoryCard key={p.id} post={p} />
          ))}
        </div>
      )}
    </div>
  );
}
