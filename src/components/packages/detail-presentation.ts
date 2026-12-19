import type { PublicPackage } from "@/features/packages/contracts";
import { placeLabel } from "@/features/search/applied-filters";
import { validDate, type PackageSearch } from "@/features/search/query";

function nonblank(values: readonly string[]) {
  return values.map((value) => value.trim()).filter(Boolean);
}

// Presentation only: never changes eligibility, quote arithmetic or URL state.
export function detailContent(item: PublicPackage) {
  return {
    title: item.title.trim() || "Package title not provided",
    agency: item.agency.name.trim() || "Agency name not provided",
    description:
      item.description.trim() || "A description has not been provided.",
    destinations:
      nonblank(item.destinations.map(({ name }) => name)).join(" → ") ||
      "Destinations not specified",
    origins:
      nonblank(item.origins).map(placeLabel).join(", ") || "Not specified",
    inclusions: nonblank(item.inclusions),
    exclusions: nonblank(item.exclusions),
    cancellationTerms:
      item.cancellationTerms?.trim() ||
      "Cancellation terms have not been specified. Ask the agency before making arrangements.",
  };
}

export function detailAlternatives(
  id: string,
  related: readonly PublicPackage[],
) {
  // The caller supplies publicly eligible projections. Do not manufacture or
  // relax eligibility here; remove the current package before the display limit.
  return related.filter((item) => item.id !== id).slice(0, 3);
}

export function requestedTripDates(
  search: Pick<PackageSearch, "startsOn" | "endsOn">,
) {
  if (
    !validDate(search.startsOn) ||
    (search.endsOn &&
      (!validDate(search.endsOn) || search.endsOn < search.startsOn))
  )
    return null;
  const label = (iso: string) =>
    new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${iso}T00:00:00Z`));
  return {
    startsOn: search.startsOn,
    startLabel: label(search.startsOn),
    endsOn: search.endsOn,
    endLabel: search.endsOn ? label(search.endsOn) : "",
  };
}
