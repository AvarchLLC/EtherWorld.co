import { NextResponse, type NextRequest } from "next/server";

/**
 * Ghost slugs are always lower-case, and Ghost itself 301s /tag/Jobs/ → /tag/jobs/. Inbound links to the old
 * site use both spellings, so normalise here. This must happen before the page cache: ISR keys are
 * case-insensitive, so a redirect issued from inside a page would be cached and served for the canonical URL too.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const lower = pathname.toLowerCase();
  if (pathname === lower) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = lower;
  return NextResponse.redirect(url, 308);
}

export const config = {
  // Skip Next internals, API routes and anything with a file extension (images, sitemap.xml, …).
  matcher: "/((?!_next/|api/|.*\\..*).*)",
};
