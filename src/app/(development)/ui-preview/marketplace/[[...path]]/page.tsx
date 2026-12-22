import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SearchPage } from "@/components/packages/search-page";
import { ComparisonPage } from "@/components/packages/comparison-page";
import { PackageDetail } from "@/components/packages/package-detail";
import { normalizePackageSearch } from "@/features/search/query";
import type { SearchInput } from "@/features/home/planning";
import { readMarketplaceView } from "@/components/packages/marketplace-view";
import { readPackageDetailView } from "@/components/packages/detail-view";
export const metadata: Metadata = {
  title: "Marketplace demonstration",
  robots: { index: false, follow: false },
};
export default async function MarketplacePreview({
  params,
  searchParams,
}: {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<SearchInput>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { demoRepository, DEMO_NOW } =
    await import("@/components/dev/marketplace-fixtures");
  const path = (await params).path ?? [],
    input = await searchParams;
  const search = normalizePackageSearch(input, "2026-10-20"),
    repository = demoRepository(
      typeof input.scenario === "string" ? input.scenario : "",
    );
  let content;
  if (!path.length) {
    const { result, selected } = await readMarketplaceView(
      repository,
      search,
      DEMO_NOW,
    );
    content = (
      <SearchPage
        search={search}
        input={input}
        today="2026-10-20"
        result={result}
        selected={selected}
        demo
      />
    );
  } else if (path.length === 1 && path[0] === "compare") {
    const { result, selected } = await readMarketplaceView(
      repository,
      search,
      DEMO_NOW,
    );
    content = (
      <ComparisonPage
        search={search}
        items={selected}
        today="2026-10-20"
        unavailable={result.status === "unavailable"}
        error={result.status === "error"}
        demo
      />
    );
  } else if (path.length === 2) {
    const { item, selected, related } = await readPackageDetailView(
      repository,
      { agencySlug: path[0]!, packageSlug: path[1]! },
      search,
      DEMO_NOW,
    );
    if (!item) notFound();
    content = (
      <PackageDetail
        item={item}
        search={search}
        demo
        related={related}
        selected={selected}
        today="2026-10-20"
      />
    );
  } else notFound();
  return (
    <>
      <SiteHeader />
      <aside
        aria-label="Development demonstration"
        className="border-y border-warning bg-warning-surface px-5 py-4 text-center text-sm font-semibold text-warning"
      >
        <p role="note">
          Development demonstration only · synthetic agencies, prices and
          availability · fixed test date 20 October 2026 · no live offers,
          bookings or inquiries
        </p>
      </aside>
      {content}
      <SiteFooter />
    </>
  );
}
