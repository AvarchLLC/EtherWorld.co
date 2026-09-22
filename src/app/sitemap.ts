import type { MetadataRoute } from "next";
import { getAllAuthors, getAllSlugs, getAllTags } from "@/lib/ghost";
import { UPGRADES } from "@/lib/upgrades";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, pages, tags, authors] = await Promise.all([getAllSlugs("posts"), getAllSlugs("pages"), getAllTags(), getAllAuthors()]);

  return [
    { url: absoluteUrl("/"), changeFrequency: "hourly", priority: 1 },
    ...posts.map((p) => ({ url: absoluteUrl(`/${p.slug}/`), lastModified: p.updated_at, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...pages.map((p) => ({ url: absoluteUrl(`/${p.slug}/`), lastModified: p.updated_at, changeFrequency: "monthly" as const, priority: 0.5 })),
    ...tags.map((t) => ({ url: absoluteUrl(`/tag/${t.slug}/`), changeFrequency: "daily" as const, priority: 0.6 })),
    ...UPGRADES.map((u) => ({ url: absoluteUrl(`/upgrade/${u.slug}/`), changeFrequency: "daily" as const, priority: 0.7 })),
    ...authors.map((a) => ({ url: absoluteUrl(`/author/${a.slug}/`), changeFrequency: "weekly" as const, priority: 0.4 })),
  ];
}
