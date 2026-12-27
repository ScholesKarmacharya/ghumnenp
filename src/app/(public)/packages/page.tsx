import type { Metadata } from "next";
import { SearchPage } from "@/components/packages/search-page";
import { normalizePackageSearch } from "@/features/search/query";
import { readMarketplaceView } from "@/components/packages/marketplace-view";
import { publicPackageRepository } from "@/features/packages/repository.server";
import type { SearchInput } from "@/features/home/planning";
export const metadata: Metadata = {
  alternates: { canonical: "/packages" },
  title: "Explore Nepal travel packages",
  description:
    "Explore Nepal travel packages by destination, dates, group size and total budget. Agency offers will appear when the marketplace is ready.",
  robots: { index: false, follow: true },
};
export default async function PackagesPage({
  searchParams,
}: {
  searchParams: Promise<SearchInput>;
}) {
  const input = await searchParams;
  const search = normalizePackageSearch(input);
  const { result, selected } = await readMarketplaceView(
    publicPackageRepository,
    search,
  );
  return (
    <SearchPage
      search={search}
      result={result}
      selected={selected}
      input={input}
    />
  );
}
