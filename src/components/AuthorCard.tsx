import Link from "next/link";
import type { Author } from "@/lib/types";
import { Avatar } from "./Avatar";

export function AuthorCard({ author }: { author: Author }) {
  return (
    <div className="flex items-start gap-4 rounded-xl border border-line bg-surface/60 p-5">
      <Avatar src={author.profile_image} name={author.name} size={56} />
      <div className="min-w-0">
        <p className="text-[0.68rem] font-bold uppercase tracking-[0.1em] text-muted">Written by</p>
        <Link href={`/author/${author.slug}/`} className="font-display text-lg font-semibold text-ink hover:text-accent-text">
          {author.name}
        </Link>
        {author.bio && <p className="clamp-3 mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-2">{author.bio}</p>}
      </div>
    </div>
  );
}
