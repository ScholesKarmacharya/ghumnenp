import type { PublicPackageRepository } from "@/features/packages/contracts";
import type { PackageSearch } from "@/features/search/query";
import { comparisonPackages, searchPackages } from "@/features/search/service";

// Request-local read adapter. Both frontend views use the same candidate
// snapshot and existing public projection; it does not enable a repository.
export async function readMarketplaceView(
  repository: PublicPackageRepository,
  search: PackageSearch,
  now = new Date().toISOString(),
) {
  let source: ReturnType<PublicPackageRepository["candidates"]> | undefined;
  const snapshot: PublicPackageRepository = {
    candidates: () => (source ??= repository.candidates()),
  };
  const result = await searchPackages(snapshot, search, now);
  const selected =
    result.status === "ready" && search.compare.length
      ? await comparisonPackages(snapshot, search, now)
      : [];
  return { result, selected };
}
