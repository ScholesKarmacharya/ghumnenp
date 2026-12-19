"use client";

import { appliedFilters } from "@/features/search/applied-filters";
import { packageSearchHref } from "@/features/search/query";
import { searchBase } from "@/features/packages/paths";
import { useMarketplace } from "./marketplace-navigation";

export function AppliedFilterChips() {
  const { search, demo, pending, navigate } = useMarketplace();
  const chips = appliedFilters(search);
  if (!chips.length) return null;
  return (
    <div
      aria-label="Applied filters"
      role="group"
      className="flex flex-wrap gap-2 border-t border-border pt-4"
    >
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          disabled={pending}
          aria-label={chip.removalLabel ?? `Remove ${chip.label} filter`}
          onClick={() =>
            navigate(
              packageSearchHref(
                search,
                { ...chip.patch, page: 1 },
                searchBase(demo),
              ),
              "filters",
            )
          }
          className="inline-flex min-h-control max-w-full items-center gap-3 rounded-control border border-border-strong bg-home-inset px-3 py-2 text-left text-sm text-primary transition-colors hover:bg-sand disabled:cursor-wait disabled:opacity-60 motion-reduce:transition-none"
        >
          <span className="min-w-0 break-words">{chip.label}</span>
          <span aria-hidden="true" className="shrink-0 text-lg leading-none">
            ×
          </span>
        </button>
      ))}
    </div>
  );
}
