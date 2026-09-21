import Link from "next/link";
import { StoryCard } from "@/components/Stories";
import { getPosts } from "@/lib/ghost";

export default async function NotFound() {
  const { posts } = await getPosts({ limit: 3 }).catch(() => ({ posts: [] }));
  return (
    <div className="page-container py-20 md:py-28">
      <div className="mx-auto max-w-xl text-center">
        <p className="font-display text-8xl font-semibold text-accent-text/80">404</p>
        <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-ink">This block wasn’t found.</h1>
        <p className="mt-4 text-lg text-ink-2">The page you’re after may have moved or never existed. Try search, or catch up on the latest stories below.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="btn btn-primary">Back to home</Link>
          <Link href="/search/" className="btn btn-ghost">Search</Link>
        </div>
      </div>
      {posts.length > 0 && (
        <div className="mt-20 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <StoryCard key={p.id} post={p} />
          ))}
        </div>
      )}
    </div>
  );
}
