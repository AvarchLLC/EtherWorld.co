import type { Metadata } from "next";
import { NewsletterForm } from "@/components/NewsletterForm";

export const metadata: Metadata = {
  title: "Subscribe",
  description: "One weekly digest of Ethereum protocol calls, EIP changes and the stories that matter.",
  alternates: { canonical: "/subscribe/" },
};

export default function SubscribePage() {
  return (
    <div className="page-container py-16 md:py-24">
      <div className="mx-auto max-w-2xl text-center">
        <p className="kicker">The EtherWorld newsletter</p>
        <h1 className="mt-3 font-display text-5xl font-semibold leading-[1.05] tracking-[-0.025em] text-ink md:text-6xl">Ethereum, without the noise.</h1>
        <p className="mx-auto mt-6 max-w-xl text-xl leading-relaxed text-ink-2">
          A single weekly digest: what happened on All Core Devs, which EIPs moved, and the stories worth your time.
        </p>
        <NewsletterForm tone="paper" className="mx-auto mt-10 max-w-lg text-left" />
      </div>
    </div>
  );
}
