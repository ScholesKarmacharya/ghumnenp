import type { Metadata } from "next";
import { ComparisonPage } from "@/components/packages/comparison-page";
import { normalizePackageSearch } from "@/features/search/query";
import type { SearchInput } from "@/features/home/planning";
export const metadata: Metadata = {
  title: "Compare Nepal travel packages",
  robots: { index: false, follow: false },
};
export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<SearchInput>;
}) {
  const search = normalizePackageSearch(await searchParams);
  // No cached selection or query-string ID is proof of current public access.
  return <ComparisonPage search={search} items={[]} unavailable />;
}
