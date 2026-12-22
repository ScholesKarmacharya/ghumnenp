import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
export const metadata: Metadata = {
  title: "Agency information unavailable",
  robots: { index: false, follow: false },
};
export default async function AgencyPage({
  params,
}: {
  params: Promise<{ agencySlug: string }>;
}) {
  const { agencySlug } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(agencySlug) || agencySlug.length > 100)
    notFound();
  return (
    <main id="main-content" tabIndex={-1} className="home-container py-14">
      <section className="max-w-reading space-y-5">
        <h1 className="font-display text-3xl text-primary">
          Agency information is not available yet
        </h1>
        <p className="leading-relaxed text-muted">
          Public agency profiles are not connected. The URL does not confirm an
          agency’s existence, status, contact details or published offers.
        </p>
        <Link href="/agencies" className="home-action bg-primary text-white">
          About agency discovery
        </Link>
        <Link href="/packages" className="home-text-link ml-3">
          Return to package discovery
        </Link>
      </section>
    </main>
  );
}
