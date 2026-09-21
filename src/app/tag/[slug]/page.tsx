import type { Metadata } from "next";
import { TagListing, tagMetadata } from "@/components/Listing";

export const revalidate = 300;
export const generateStaticParams = () => []; // render on first request, then cache (ISR)

type Props = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => tagMetadata((await params).slug, 1);

export default async function Page({ params }: Props) {
  return <TagListing slug={(await params).slug} page={1} />;
}
