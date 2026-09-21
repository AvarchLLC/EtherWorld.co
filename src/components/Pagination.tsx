import Link from "next/link";
import type { Pagination as PaginationInfo } from "@/lib/types";

/** `basePath` like "/tag/acd" — page 1 is the bare path, later pages are /page/N/ (matches Ghost's URLs). */
export function Pagination({ basePath, pagination }: { basePath: string; pagination: PaginationInfo }) {
  const { page, pages } = pagination;
  if (pages <= 1) return null;

  const href = (n: number) => (n === 1 ? `${basePath}/` : `${basePath}/page/${n}/`);

  // window of page numbers around the current page, always showing first/last
  const set = new Set([1, pages, page - 1, page, page + 1]);
  if (page <= 3) [2, 3, 4].forEach((n) => set.add(n));
  if (page >= pages - 2) [pages - 1, pages - 2, pages - 3].forEach((n) => set.add(n));
  const nums = [...set].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);

  const item = "inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-semibold transition-colors";

  return (
    <nav aria-label="Pagination" className="mt-14 flex flex-wrap items-center justify-center gap-1.5">
      {pagination.prev ? (
        <Link href={href(pagination.prev)} rel="prev" className={`${item} border border-line hover:border-accent-text hover:text-accent-text`}>
          ← Newer
        </Link>
      ) : null}
      {nums.map((n, i) => (
        <span key={n} className="contents">
          {i > 0 && n - nums[i - 1] > 1 && <span className="px-1 text-muted">…</span>}
          {n === page ? (
            <span aria-current="page" className={`${item} bg-accent text-on-accent`}>
              {n}
            </span>
          ) : (
            <Link href={href(n)} className={`${item} text-ink-2 hover:bg-surface hover:text-accent-text`}>
              {n}
            </Link>
          )}
        </span>
      ))}
      {pagination.next ? (
        <Link href={href(pagination.next)} rel="next" className={`${item} border border-line hover:border-accent-text hover:text-accent-text`}>
          Older →
        </Link>
      ) : null}
    </nav>
  );
}
