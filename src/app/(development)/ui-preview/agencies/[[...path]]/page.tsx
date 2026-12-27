import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { AgencyProfile } from "@/components/discovery/agency-profile";
export const metadata: Metadata = {
  title: "Development agency demonstration",
  robots: { index: false, follow: false },
};
export default async function AgencyPreview({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { path = [] } = await params;
  if (path.length > 1) notFound();
  const { agencyDemonstration } =
    await import("@/components/dev/agency-fixtures");
  const demo = path[0] ? agencyDemonstration(path[0]) : null;
  if (path.length && !demo) notFound();
  return (
    <>
      <SiteHeader />
      {demo ? (
        <AgencyProfile {...demo} demo />
      ) : (
        <main id="main-content" className="home-container space-y-6 py-10">
          <h1 className="font-display text-3xl text-primary">
            Development-only agency discovery
          </h1>
          <p className="text-muted">
            Synthetic layout fixtures. No real businesses, contacts or reviews.
          </p>
          <Link
            href="/ui-preview/agencies/demo-agency-0"
            className="home-action bg-primary text-white"
          >
            Open demonstration profile
          </Link>
        </main>
      )}
      <SiteFooter />
    </>
  );
}
