"use client";

import type { FilterDraft } from "@/features/search/filter-form";

type SearchDraft = {
  key: string;
  draft: FilterDraft;
  errors: Record<string, string>;
  filtersOpen: boolean;
};

// A maximum of two in-memory entries (public / development). Nothing is put
// in URLs, cookies, storage or logs. Reloading the tab discards unsent edits.
// Shared by the controlled search/detail/comparison flow, not a global form store.
const drafts = new Map<string, SearchDraft>();
function copy(value: SearchDraft): SearchDraft {
  return {
    ...value,
    draft: { ...value.draft, interests: [...value.draft.interests] },
    errors: { ...value.errors },
  };
}
export function savedComparisonDraft(base: string, key: string) {
  const value = drafts.get(base);
  return value?.key === key ? copy(value) : undefined;
}
export function rememberComparisonDraft(base: string, value: SearchDraft) {
  drafts.set(base, copy(value));
  if (drafts.size > 2) drafts.delete(drafts.keys().next().value!);
}
export function clearComparisonDraft(base: string) {
  drafts.delete(base);
}
export function discardStaleComparisonDraft(base: string, key: string) {
  if (drafts.get(base)?.key !== key) drafts.delete(base);
}
