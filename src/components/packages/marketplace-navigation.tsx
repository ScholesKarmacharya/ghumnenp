"use client";

import { T } from "@/components/discovery/locale";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { SearchInput } from "@/features/home/planning";
import {
  packageSearchHref,
  searchParams,
  validatePackageSearch,
  type PackageSearch,
} from "@/features/search/query";
import {
  clearedPackageFilters,
  filterDraft,
  filterSnapshotKey,
  type FilterDraft,
  type FilterField,
} from "@/features/search/filter-form";
import { searchBase, compareBase } from "@/features/packages/paths";
import {
  nextComparisonIds,
  resolvedComparison,
  type ComparisonChoice,
} from "@/features/search/comparison";
import {
  clearComparisonDraft,
  rememberComparisonDraft,
  savedComparisonDraft,
  discardStaleComparisonDraft,
} from "./comparison-draft";
import { isDetailPath, isMarketplacePath } from "./marketplace-paths";

type NavigationKind = "filters" | "comparison" | "page" | "detail";
type MarketplaceContext = {
  search: PackageSearch;
  demo: boolean;
  pending: boolean;
  comparisonEnabled: boolean;
  selected: readonly ComparisonChoice[];
  omittedSelections: number;
  comparisonPage: boolean;
  filtersOpen: boolean;
  setFiltersOpen: (open: boolean) => void;
  draft: FilterDraft;
  errors: Record<string, string>;
  updateField: (field: FilterField, value: string) => void;
  updateInterest: (interest: string, checked: boolean) => void;
  applyFilters: (form: HTMLFormElement) => void;
  clearFilters: () => void;
  clearComparison: () => void;
  cleanComparison: () => void;
  toggleCompare: (id: string) => void;
  navigate: (href: string, kind: NavigationKind) => boolean;
};
const MarketplaceContext = createContext<MarketplaceContext | null>(null);

function focusResults(comparisonPage = false, detailPath?: string) {
  document
    .getElementById(
      detailPath
        ? "package-detail-title"
        : comparisonPage
          ? "comparison-title"
          : "package-results-title",
    )
    ?.focus();
}

export function MarketplaceProvider({
  search,
  input,
  today,
  demo,
  comparisonEnabled,
  selectedPackages = [],
  availableIds = [],
  comparisonPage = false,
  detailPath,
  resultMessage,
  children,
}: {
  search: PackageSearch;
  input?: SearchInput;
  today: string;
  demo: boolean;
  comparisonEnabled: boolean;
  selectedPackages?: readonly ComparisonChoice[];
  availableIds?: readonly string[];
  comparisonPage?: boolean;
  detailPath?: string;
  resultMessage: string;
  children: ReactNode;
}) {
  const initial = validatePackageSearch(
    input ?? Object.fromEntries(searchParams(search)),
    today,
  );
  const key = filterSnapshotKey(search, initial.fieldErrors, input);
  const base = searchBase(demo);
  const auxiliaryPage = comparisonPage || !!detailPath;
  const currentBase = detailPath ?? (comparisonPage ? compareBase(demo) : base);
  const [formState, setFormState] = useState(() => ({
    key,
    draft: filterDraft(search, input, initial.fieldErrors),
    errors: initial.fieldErrors,
    ...(!auxiliaryPage ? savedComparisonDraft(base, key) : undefined),
  }));
  const [filtersOpen, setFiltersOpen] = useState(
    () => !auxiliaryPage && !!savedComparisonDraft(base, key)?.filtersOpen,
  );
  const selected = comparisonEnabled
    ? resolvedComparison(search.compare, selectedPackages)
    : [];
  const selectionIds = selected.map(({ id }) => id);
  const effectiveSearch = comparisonEnabled
    ? { ...search, compare: selectionIds }
    : search;
  const omittedSelections = comparisonEnabled
    ? search.compare.filter((id) => !selectionIds.includes(id)).length
    : 0;
  // Only applied filter changes (including history) replace drafts. Comparison
  // and pagination changes leave draft values and disclosure state intact.
  if (formState.key !== key)
    setFormState({
      key,
      draft: filterDraft(search, input, initial.fieldErrors),
      errors: initial.fieldErrors,
    });
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState("");
  const router = useRouter();
  const locked = useRef(false);
  const operation = useRef<{
    href: string;
    kind: NavigationKind;
    focusTarget: HTMLElement | null;
    selectionIndex: number;
  } | null>(null);

  useEffect(() => {
    discardStaleComparisonDraft(base, key);
    if (!auxiliaryPage && savedComparisonDraft(base, key))
      rememberComparisonDraft(base, { ...formState, filtersOpen });
  }, [base, auxiliaryPage, key, formState, filtersOpen]);

  useEffect(() => {
    // A later-hydrating auxiliary page must not take focus back from a
    // traveler who has already opened or entered the shared navigation.
    if (document.activeElement?.closest("[data-site-header]")) return;
    if (auxiliaryPage || savedComparisonDraft(base, key))
      focusResults(comparisonPage, detailPath);
    // New routes receive useful heading focus; query-only changes restore the
    // triggering control through the operation effect below.
  }, [base, auxiliaryPage, comparisonPage, detailPath, key]);

  useEffect(() => {
    const leave = () => {
      if (!isMarketplacePath(location.pathname, demo))
        clearComparisonDraft(base);
    };
    const clear = () => clearComparisonDraft(base);
    const outsideLink = (event: MouseEvent) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const anchor =
        event.target instanceof Element
          ? event.target.closest("a[href]")
          : null;
      if (!(anchor instanceof HTMLAnchorElement) || anchor.target === "_blank")
        return;
      const target = new URL(anchor.href, location.origin);
      if (
        target.origin !== location.origin ||
        !isMarketplacePath(target.pathname, demo)
      )
        clear();
    };
    document.addEventListener("click", outsideLink, true);
    window.addEventListener("popstate", leave);
    window.addEventListener("pagehide", clear);
    return () => {
      document.removeEventListener("click", outsideLink, true);
      window.removeEventListener("popstate", leave);
      window.removeEventListener("pagehide", clear);
      queueMicrotask(leave);
    };
  }, [base, demo]);

  useEffect(() => {
    if (pending) return;
    locked.current = false;
    const completed = operation.current;
    if (!completed) return;
    const target = new URL(completed.href, location.origin);
    if (
      target.pathname !== location.pathname ||
      target.search !== location.search
    )
      return;
    operation.current = null;
    if (completed.kind === "filters" || completed.kind === "page")
      focusResults(comparisonPage, detailPath);
    else if (completed.focusTarget?.isConnected)
      completed.focusTarget.focus({ preventScroll: true });
    else {
      const controls = document.querySelectorAll<HTMLButtonElement>(
        "[data-comparison-remove]",
      );
      const next =
        controls[Math.min(completed.selectionIndex, controls.length - 1)];
      if (next) next.focus({ preventScroll: true });
      else focusResults(comparisonPage, detailPath);
    }
  }, [pending, search, comparisonPage, detailPath]);

  function navigate(href: string, kind: NavigationKind) {
    if (locked.current) return false;
    const target = new URL(href, location.origin);
    if (
      target.origin !== location.origin ||
      !isMarketplacePath(target.pathname, demo)
    )
      return false;
    if (kind === "filters") clearComparisonDraft(base);
    if (
      !auxiliaryPage &&
      (target.pathname === compareBase(demo) ||
        isDetailPath(target.pathname, demo))
    )
      rememberComparisonDraft(base, { ...formState, filtersOpen });
    setNotice(
      kind === "comparison"
        ? "Comparison selection updated."
        : kind === "detail"
          ? "Opening package details."
          : kind === "filters"
            ? "Search preferences updated."
            : "Marketplace view updated.",
    );
    if (
      target.pathname === location.pathname &&
      target.search === location.search
    ) {
      if (kind !== "comparison")
        requestAnimationFrame(() => focusResults(comparisonPage, detailPath));
      return true;
    }
    // Synchronous guard closes the gap before React paints disabled controls.
    // Every mutation shares this one transition; no stale second push can win.
    locked.current = true;
    operation.current = {
      href,
      kind,
      focusTarget:
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null,
      selectionIndex: Number(
        document.activeElement instanceof HTMLElement
          ? (document.activeElement.dataset.comparisonIndex ?? 0)
          : 0,
      ),
    };
    startTransition(() => router.push(href, { scroll: kind === "detail" }));
    return true;
  }

  function applyFilters(form: HTMLFormElement) {
    if (locked.current) return;
    const validation = validatePackageSearch(
      {
        ...formState.draft,
        compare: effectiveSearch.compare.join(","),
        season: search.season,
      },
      today,
    );
    if (!formState.draft.travelers)
      validation.fieldErrors.travelers =
        "Enter a whole number of travelers from 1 to 10,000.";
    for (const element of form.elements) {
      if (element instanceof HTMLInputElement && element.validity.badInput)
        validation.fieldErrors[element.name] = "Enter a valid number.";
    }
    const errors = validation.fieldErrors;
    setFormState((state) => ({ ...state, errors }));
    if (Object.keys(errors).length) {
      setNotice("");
      requestAnimationFrame(() =>
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    navigate(
      packageSearchHref(validation.search, { page: 1 }, base),
      "filters",
    );
  }

  function clearFilters() {
    const cleared = clearedPackageFilters(effectiveSearch);
    if (!navigate(packageSearchHref(cleared, {}, base), "filters")) return;
    setFormState((state) => ({
      ...state,
      draft: filterDraft(cleared),
      errors: {},
    }));
  }
  function clearComparison() {
    navigate(
      packageSearchHref(search, { compare: [] }, currentBase),
      "comparison",
    );
  }
  function toggleCompare(id: string) {
    if (!comparisonEnabled || locked.current) return;
    const next = nextComparisonIds(selectionIds, id, availableIds);
    if (next.join(",") === selectionIds.join(",")) return;
    navigate(
      packageSearchHref(
        effectiveSearch,
        {
          compare: next,
        },
        currentBase,
      ),
      "comparison",
    );
  }
  return (
    <MarketplaceContext
      value={{
        search: effectiveSearch,
        demo,
        pending,
        comparisonEnabled,
        selected,
        omittedSelections,
        comparisonPage,
        filtersOpen,
        setFiltersOpen,
        draft: formState.draft,
        errors: formState.errors,
        updateField: (field, value) =>
          setFormState((state) => ({
            ...state,
            draft: { ...state.draft, [field]: value },
          })),
        updateInterest: (interest, checked) =>
          setFormState((state) => ({
            ...state,
            draft: {
              ...state.draft,
              interests: checked
                ? [...new Set([...state.draft.interests, interest])]
                : state.draft.interests.filter((value) => value !== interest),
            },
          })),
        applyFilters,
        clearFilters,
        clearComparison,
        cleanComparison: () =>
          navigate(
            packageSearchHref(effectiveSearch, {}, currentBase),
            "comparison",
          ),
        toggleCompare,
        navigate,
      }}
    >
      {children}
      <p
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {pending
          ? "Updating marketplace preferences. Please wait before making another change."
          : notice
            ? `${notice} ${resultMessage}`
            : ""}
      </p>
    </MarketplaceContext>
  );
}

export function useMarketplace() {
  const context = useContext(MarketplaceContext);
  if (!context) throw Error("Marketplace controls require their provider.");
  return context;
}

export function ClearFiltersAction({
  className = "home-text-link",
}: {
  className?: string;
}) {
  const { pending, clearFilters } = useMarketplace();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={clearFilters}
      className={`${className} disabled:cursor-wait disabled:opacity-60`}
    >
      <T>{"Clear all filters"}</T>
    </button>
  );
}

export function MarketplaceLink({
  href,
  children,
  kind = "page",
  className = "home-text-link",
}: {
  href: string;
  children: ReactNode;
  kind?: NavigationKind;
  className?: string;
}) {
  const { pending, navigate } = useMarketplace();
  return (
    <Link
      href={href}
      aria-disabled={pending || undefined}
      className={className}
      onClick={(event) => {
        if (pending) {
          event.preventDefault();
          return;
        }
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
          return;
        event.preventDefault();
        navigate(href, kind);
      }}
    >
      {children}
    </Link>
  );
}
