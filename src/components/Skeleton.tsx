/**
 * Loading-state primitives for `loading.tsx` files. Server components — they render before any data
 * exists, so no client JS, no hooks. The shimmer is a plain CSS animation (`.skel`, in globals.css),
 * disabled under `prefers-reduced-motion`.
 */

export function Skel({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`skel rounded-md ${className}`} />;
}

/** One story-card-shaped placeholder, matching StoryCard's proportions. */
function CardSkel() {
  return (
    <div>
      <Skel className="aspect-video w-full !rounded-[0.9rem]" />
      <Skel className="mt-4 h-3 w-16" />
      <Skel className="mt-2.5 h-5 w-full" />
      <Skel className="mt-1.5 h-5 w-2/3" />
      <Skel className="mt-3 h-3 w-24" />
    </div>
  );
}

/** Grid of card skeletons — tag/author listing pages. */
export function ListingSkeleton() {
  return (
    <div className="glow-top page-container py-14 md:py-20">
      <div className="mb-14 max-w-3xl">
        <Skel className="h-3 w-20" />
        <Skel className="mt-5 h-14 w-2/3" />
        <Skel className="mt-5 h-4 w-40" />
      </div>
      <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <CardSkel key={i} />
        ))}
      </div>
    </div>
  );
}

/** Article page: headline block, hero image, and a few paragraph lines. */
export function ArticleSkeleton() {
  return (
    <div className="glow-top page-container pt-12 md:pt-20">
      <div className="mx-auto max-w-3xl text-center">
        <Skel className="mx-auto h-6 w-28 !rounded-full" />
        <Skel className="mx-auto mt-5 h-11 w-full" />
        <Skel className="mx-auto mt-3 h-11 w-4/5" />
        <Skel className="mx-auto mt-6 h-5 w-2/3" />
      </div>
      <Skel className="mx-auto mt-12 aspect-[16/9] max-w-5xl !rounded-xl" />
      <div className="mx-auto mt-12 max-w-[44rem] space-y-4 pb-20">
        {Array.from({ length: 6 }, (_, i) => (
          <Skel key={i} className={`h-4 ${i % 3 === 2 ? "w-2/3" : "w-full"}`} />
        ))}
      </div>
    </div>
  );
}

/** Search results: input bar + a card grid. */
export function SearchSkeleton() {
  return (
    <div className="glow-top page-container py-14 md:py-20">
      <div className="mb-12 max-w-3xl">
        <Skel className="h-3 w-16" />
        <Skel className="mt-3 h-14 w-full !rounded-full" />
      </div>
      <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <CardSkel key={i} />
        ))}
      </div>
    </div>
  );
}

/** Upgrade tracker page: stat header + EIP card grid. */
export function UpgradeSkeleton() {
  return (
    <div className="glow-top page-container py-14 md:py-20">
      <div className="max-w-3xl">
        <Skel className="h-6 w-32 !rounded-full" />
        <Skel className="mt-5 h-16 w-1/2" />
        <Skel className="mt-6 h-24 w-full !rounded-xl" />
      </div>
      <div className="mt-16 grid gap-4 sm:grid-cols-2 md:mt-20">
        {Array.from({ length: 4 }, (_, i) => (
          <Skel key={i} className="h-32 w-full !rounded-xl" />
        ))}
      </div>
    </div>
  );
}
