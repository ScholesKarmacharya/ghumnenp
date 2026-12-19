import type {
  PublicPackage,
  PublicPackageRepository,
} from "@/features/packages/contracts";
import type { PackageSearch } from "@/features/search/query";
import { comparisonPackages, searchPackages } from "@/features/search/service";

// Frontend read adapter only. Reuse the existing public comparison projection
// for detail eligibility, group/dates and effective policy, from one snapshot.
export async function readPackageDetailView(
  repository: PublicPackageRepository,
  route: { agencySlug: string; packageSlug: string },
  search: PackageSearch,
  now: string,
) {
  const closed = { item: null, selected: [], related: [] };
  if (search.issues.length) return closed;
  let source: ReturnType<PublicPackageRepository["candidates"]> | undefined;
  const snapshot: PublicPackageRepository = {
    candidates: () => (source ??= repository.candidates()),
  };
  try {
    const candidates = await snapshot.candidates();
    if (candidates.status !== "ready" || !candidates.complete) return closed;
    const candidate = candidates.items.find(
      (item) =>
        item.agency.slug === route.agencySlug &&
        item.slug === route.packageSlug,
    );
    if (!candidate) return closed;
    const [item] = await comparisonPackages(
      snapshot,
      { ...search, compare: [candidate.id] },
      now,
    );
    if (!item) return closed;
    const selected = search.compare.length
      ? await comparisonPackages(snapshot, search, now)
      : [];
    const result = await searchPackages(snapshot, search, now);
    return {
      item,
      selected,
      related:
        result.status === "ready"
          ? result.items
          : ([] as readonly PublicPackage[]),
    };
  } catch {
    return closed;
  }
}
