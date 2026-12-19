import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { EmptyState } from "@/components/ui/feedback";
import {
  normalizePackageSearch,
  packageSearchHref,
} from "@/features/search/query";
import type { SearchInput } from "@/features/home/planning";
export const metadata: Metadata = {
  title: "Package information",
  robots: { index: false, follow: false },
};
export default async function PackagePage({
  params,
  searchParams,
}: {
  params: Promise<{ agencySlug: string; packageSlug: string }>;
  searchParams: Promise<SearchInput>;
}) {
  const route = await params,
    search = normalizePackageSearch(await searchParams);
  if (
    !Object.values(route).every(
      (value) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value) && value.length <= 100,
    )
  )
    notFound();
  // Identical response for every valid slug while live reads are blocked.
  // Never infer existence, approval, identity or prices from a user-supplied URL.
  return (
    <main id="main-content" tabIndex={-1} className="home-container py-12">
      <EmptyState
        headingAs="h1"
        title="Package information is not available yet"
        description="Published agency packages are being prepared. No price or availability can be confirmed here yet."
        action={
          <Link
            href={packageSearchHref(search)}
            className="home-action bg-primary text-white"
          >
            Back to package search
          </Link>
        }
      />
    </main>
  );
}
