"use client";
import { useMarketplace } from "./marketplace-navigation";
import { packageSearchHref } from "@/features/search/query";
import { ShareTools } from "@/components/discovery/share-tools";
export function ComparisonShare() {
  const { search, selected, pending, comparisonEnabled, demo } =
    useMarketplace();
  if (demo)
    return (
      <p className="text-sm text-muted">
        Design demonstration: these synthetic selections are not public offers
        and cannot be shared as live packages.
      </p>
    );
  return (
    <ShareTools
      path={packageSearchHref(
        search,
        { compare: comparisonEnabled ? selected.map((s) => s.id) : [] },
        "/packages/compare",
      )}
      disabled={pending}
    />
  );
}
