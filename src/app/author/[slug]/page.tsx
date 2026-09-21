import type { Metadata } from "next";
import { AuthorListing, authorMetadata } from "@/components/Listing";

export const revalidate = 300;
export const generateStaticParams = () => []; // render on first request, then cache (ISR)

type Props = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => authorMetadata((await params).slug, 1);

export default async function Page({ params }: Props) {
  return <AuthorListing slug={(await params).slug} page={1} />;
}
