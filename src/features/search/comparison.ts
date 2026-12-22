import type { PublicPackage } from "@/features/packages/contracts";

export const comparisonLimit = 4;
export type ComparisonChoice = {
  id: string;
  title: string;
  agencyName: string;
};

export function comparisonChoices(
  items: readonly PublicPackage[],
): ComparisonChoice[] {
  return items.map(({ id, title, agency }) => ({
    id,
    title,
    agencyName: agency.name,
  }));
}

// Only choices resolved by the existing public eligibility service count.
// Preserve URL order, deduplicate and enforce the same four-slot limit.
export function resolvedComparison<T extends { id: string }>(
  requested: readonly string[],
  eligible: readonly T[],
) {
  const byId = new Map(eligible.map((item) => [item.id, item]));
  return [...new Set(requested)]
    .flatMap((id) => {
      const item = byId.get(id);
      return item ? [item] : [];
    })
    .slice(0, comparisonLimit);
}

export function nextComparisonIds(
  current: readonly string[],
  id: string,
  available: readonly string[],
) {
  const selected = [...new Set(current)].slice(0, comparisonLimit);
  if (selected.includes(id)) return selected.filter((value) => value !== id);
  if (selected.length >= comparisonLimit || !available.includes(id))
    return selected;
  return [...selected, id];
}
