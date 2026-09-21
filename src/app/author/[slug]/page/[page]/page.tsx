import type { Metadata } from "next";
import { AuthorListing, authorMetadata, parsePage } from "@/components/Listing";

export const revalidate = 300;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ slug: string; page: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, page } = await params;
  return authorMetadata(slug, parsePage(page));
}

export default async function Page({ params }: Props) {
  const { slug, page } = await params;
  return <AuthorListing slug={slug} page={parsePage(page)} />;
}
