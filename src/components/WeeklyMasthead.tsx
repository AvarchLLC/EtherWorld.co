import Link from "next/link";
import { Avatar } from "./Avatar";
import { ShareBar } from "./ShareBar";
import { formatDateLong, readingLabel } from "@/lib/format";
import type { Author } from "@/lib/types";

type Props = {
  edition: string;
  title: string;
  excerpt: string | null;
  authors: Author[] | undefined;
  publishedAt: string;
  readingTime: number;
  url: string;
};

/** Header for a Weekly edition: the crimson band's "big outlined number" treatment, brought onto the article page. */
export function WeeklyMasthead({ edition, title, excerpt, authors, publishedAt, readingTime, url }: Props) {
  return (
    <header className="glow-top page-container pt-12 md:pt-20">
      <div className="mx-auto max-w-3xl text-center">
        <p className="kicker-pill mx-auto">
          <span aria-hidden className="size-1.5 rounded-full bg-hi" />
          EtherWorld Weekly
        </p>

        <div className="mt-6 flex items-center justify-center gap-4 sm:gap-6">
          <span aria-hidden className="numeral text-[4.5rem] leading-[0.8] sm:text-[6rem]">
            {edition}
          </span>
          <h1 className="max-w-xl text-left font-display text-[1.9rem] font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-[2.6rem]">
            {title}
          </h1>
        </div>

        {excerpt && <p className="mx-auto mt-6 max-w-2xl font-display text-[1.2rem] leading-relaxed text-ink-2 text-pretty md:text-[1.35rem]">{excerpt}</p>}

        <div className="mx-auto mt-9 flex max-w-xl flex-wrap items-center justify-center gap-x-5 gap-y-3 border-y border-line py-4 text-sm text-muted">
          <div className="flex items-center gap-3">
            <span className="flex -space-x-2">
              {authors?.map((a) => (
                <Avatar key={a.id} src={a.profile_image} name={a.name} size={36} className="ring-2 ring-paper" />
              ))}
            </span>
            <span className="text-left">
              <span className="block font-semibold text-ink">
                {authors?.map((a, i) => (
                  <span key={a.id}>
                    {i > 0 && ", "}
                    <Link href={`/author/${a.slug}/`} className="hover:text-accent-text">
                      {a.name}
                    </Link>
                  </span>
                ))}
              </span>
              <span>
                <time dateTime={publishedAt}>{formatDateLong(publishedAt)}</time> · {readingLabel(readingTime)}
              </span>
            </span>
          </div>
        </div>

        <div className="mt-6 xl:hidden">
          <ShareBar url={url} title={title} variant="inline" />
        </div>
      </div>
    </header>
  );
}
