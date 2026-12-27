import { formatNpr } from "@/features/pricing/group-quote";
import { validDate, type PackageSearch } from "./query";

export type AppliedFilter = {
  id: string;
  label: string;
  patch: Partial<PackageSearch>;
  removalLabel?: string;
};

export function placeLabel(value: string) {
  return value
    .replaceAll("-", " ")
    .replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

export const sortLabels = {
  relevance: "Relevance",
  price: "Total group price · low to high",
  "price-desc": "Total group price · high to low",
  duration: "Duration · short to long",
} as const;

function dateLabel(value: string) {
  return validDate(value)
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(`${value}T00:00:00Z`))
    : value;
}

// Presentation only: patches go through the existing canonical URL serializer
// and the marketplace's shared navigation lock. Group size is trip context,
// not a removable filter; sorting and comparison are independent choices.
export function appliedFilters(search: PackageSearch): AppliedFilter[] {
  if (search.issues.length) return [];
  const chips: AppliedFilter[] = [];
  if (search.destination)
    chips.push({
      id: "destination",
      label: placeLabel(search.destination),
      patch: { destination: "" },
    });
  if (search.departure)
    chips.push({
      id: "departure",
      label: `From ${placeLabel(search.departure)}`,
      patch: { departure: "" },
    });
  if (search.minBudget !== null || search.maxBudget !== null) {
    const label =
      search.minBudget !== null && search.maxBudget !== null
        ? `${formatNpr(search.minBudget)}–${formatNpr(search.maxBudget)}`
        : search.minBudget !== null
          ? `At least ${formatNpr(search.minBudget)}`
          : `Up to ${formatNpr(search.maxBudget!)}`;
    chips.push({
      id: "budget",
      label: `Group budget: ${label}`,
      patch: { minBudget: null, maxBudget: null },
    });
  }
  if (search.minDays !== null || search.maxDays !== null) {
    const label =
      search.minDays !== null && search.maxDays !== null
        ? `${search.minDays}–${search.maxDays} days`
        : search.minDays !== null
          ? `${search.minDays}+ days`
          : `Up to ${search.maxDays} days`;
    chips.push({
      id: "duration",
      label,
      patch: { minDays: null, maxDays: null },
    });
  }
  if (search.startsOn)
    chips.push({
      id: "dates",
      label: search.endsOn
        ? `${dateLabel(search.startsOn)}–${dateLabel(search.endsOn)}`
        : `From ${dateLabel(search.startsOn)}`,
      patch: { startsOn: "", endsOn: "", availability: "any" },
      removalLabel: "Remove travel dates and date-based availability filter",
    });
  if (search.season)
    chips.push({
      id: "season",
      label: `${search.season} preference`,
      patch: { season: "" },
    });
  for (const interest of search.interests)
    chips.push({
      id: `interest-${interest}`,
      label: placeLabel(interest),
      patch: {
        interests: search.interests.filter((value) => value !== interest),
      },
    });
  if (search.type)
    chips.push({
      id: "type",
      label: `${placeLabel(search.type)} travel`,
      patch: { type: "" },
    });
  if (search.availability === "confirmed")
    chips.push({
      id: "availability",
      label: "Agency-reported availability",
      patch: { availability: "any" },
    });
  return chips;
}
