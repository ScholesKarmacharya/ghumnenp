import type {
  EligibilityPolicy,
  PackageCandidate,
  PublicPackage,
  PublicPackageRepository,
  SearchResult,
} from "@/features/packages/contracts";
import { V1_ELIGIBILITY_POLICY } from "@/features/packages/contracts";
import { checkAvailability } from "@/features/availability/check";
import {
  quoteGroup,
  tripEnd,
  currentPeriod,
} from "@/features/pricing/group-quote";
import { nepalToday, type PackageSearch } from "./query";

function validPolicy(policy: EligibilityPolicy) {
  return (
    Number.isInteger(policy.reconfirmationDays) &&
    policy.reconfirmationDays >= 1 &&
    policy.reconfirmationDays <= 365
  );
}
export function isPubliclyEligible(
  item: PackageCandidate,
  now: string,
  policy: EligibilityPolicy = V1_ELIGIBILITY_POLICY,
) {
  const e = item.eligibility;
  return (
    validPolicy(policy) &&
    e.agencyApproved &&
    e.agencyActive &&
    e.subscriptionActive &&
    e.canPublish &&
    e.planActive &&
    e.quotaResolved &&
    currentPeriod(e.startsAt, e.endsAt, now) &&
    e.packageState === "published" &&
    e.revisionApproved &&
    e.destinationsPublished &&
    item.reconfirmedRevisionId === item.revisionId &&
    Date.parse(item.reconfirmedAt) <= Date.parse(now) &&
    Date.parse(item.reconfirmedAt) >
      Date.parse(now) - policy.reconfirmationDays * 86400000 &&
    item.priceRules.some(
      (rule) =>
        currentPeriod(rule.salesFrom, rule.salesUntil, now) &&
        (!rule.travelUntil || rule.travelUntil >= nepalToday(new Date(now))),
    )
  );
}
export function publicPackage(
  item: PackageCandidate,
  search: PackageSearch,
  now: string,
  policy: EligibilityPolicy = V1_ELIGIBILITY_POLICY,
): PublicPackage | null {
  if (
    !isPubliclyEligible(item, now, policy) ||
    search.travelers < item.minTravelers ||
    search.travelers > item.maxTravelers
  )
    return null;
  if (
    search.destination &&
    !item.destinations.some(
      (d) =>
        d.slug === search.destination || d.aliases.includes(search.destination),
    )
  )
    return null;
  if (search.departure && !item.origins.includes(search.departure)) return null;
  if (
    (search.minDays !== null && item.days < search.minDays) ||
    (search.maxDays !== null && item.days > search.maxDays)
  )
    return null;
  if (search.type && item.style !== search.type) return null;
  if (
    search.interests.length &&
    !search.interests.some((interest) => item.interests.includes(interest))
  )
    return null;
  if (
    search.startsOn &&
    search.endsOn &&
    tripEnd(search.startsOn, item.days) !== search.endsOn
  )
    return null;
  const quote = quoteGroup(item, search.travelers, search.startsOn, now);
  if (search.minBudget !== null || search.maxBudget !== null) {
    if (!quote.complete || !quote.wholeTripBudgetKnown) return null;
    if (
      (search.minBudget !== null && quote.totalMinor < search.minBudget) ||
      (search.maxBudget !== null && quote.totalMinor > search.maxBudget)
    )
      return null;
  }
  const availability = checkAvailability(
    item,
    search.travelers,
    search.startsOn,
    now,
    policy,
  );
  if (
    availability.blocked ||
    (search.availability === "confirmed" && !availability.confirmed)
  )
    return null;
  const sponsorship = item.sponsorship;
  // Explicit public projection: future fields added to a server candidate must
  // never begin reaching clients through an object spread.
  return {
    id: item.id,
    slug: item.slug,
    revisionId: item.revisionId,
    agency: {
      id: item.agency.id,
      slug: item.agency.slug,
      name: item.agency.name,
      verified: item.agency.verified,
    },
    title: item.title,
    description: item.description,
    destinations: item.destinations.map(({ id, slug, name, aliases }) => ({
      id,
      slug,
      name,
      aliases,
    })),
    origins: item.origins,
    interests: item.interests,
    style: item.style,
    days: item.days,
    nights: item.nights,
    minTravelers: item.minTravelers,
    maxTravelers: item.maxTravelers,
    inclusions: item.inclusions,
    exclusions: item.exclusions,
    cancellationTerms: item.cancellationTerms,
    media: item.media.map(({ image, alt, credit }) => ({ image, alt, credit })),
    itinerary: item.itinerary.map(({ day, title, notes }) => ({
      day,
      title,
      notes,
    })),
    reconfirmedAt: item.reconfirmedAt,
    quote,
    availabilityLabel: availability.label,
    sponsored:
      !!sponsorship &&
      sponsorship.entitled &&
      currentPeriod(sponsorship.startsAt, sponsorship.endsAt, now),
    matchExplanation: [
      ...(search.destination
        ? [
            `Visits ${item.destinations.find((d) => d.slug === search.destination || d.aliases.includes(search.destination))?.name ?? search.destination}`,
          ]
        : []),
      ...(search.interests.length ? ["Matches your selected interests"] : []),
      ...(search.maxBudget !== null
        ? ["Package charges fit your total group budget"]
        : []),
    ],
  };
}
export const PAGE_SIZE = 6;
export async function searchPackages(
  repository: PublicPackageRepository,
  search: PackageSearch,
  now = new Date().toISOString(),
): Promise<SearchResult> {
  if (search.issues.length) return { status: "invalid", issues: search.issues };
  try {
    const source = await repository.candidates();
    if (source.status !== "ready") return source;
    if (!source.complete || !validPolicy(source.policy))
      return {
        status: "unavailable",
        message:
          "Complete package discovery is not available yet. Please try again later.",
      };
    const visible = source.items.flatMap((item) => {
      const result = publicPackage(item, search, now, source.policy);
      return result ? [result] : [];
    });
    // Stable organic order never reads plan price, tier or placement information.
    visible.sort((a, b) => {
      if (search.sort === "price" || search.sort === "price-desc") {
        // Unknown totals always follow complete quotes in either direction.
        if (a.quote.complete !== b.quote.complete)
          return a.quote.complete ? -1 : 1;
        const ap = a.quote.complete ? a.quote.totalMinor : Infinity,
          bp = b.quote.complete ? b.quote.totalMinor : Infinity;
        if (ap !== bp)
          return (ap < bp ? -1 : 1) * (search.sort === "price-desc" ? -1 : 1);
      }
      if (search.sort === "duration" && a.days !== b.days)
        return a.days - b.days;
      const relevance = (p: PublicPackage) =>
        (search.destination && p.destinations[0]?.slug === search.destination
          ? 2
          : 0) + search.interests.filter((i) => p.interests.includes(i)).length;
      return (
        relevance(b) - relevance(a) ||
        b.reconfirmedAt.localeCompare(a.reconfirmedAt) ||
        a.id.localeCompare(b.id)
      );
    });
    const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE)),
      page = Math.min(search.page, pages);
    return {
      status: "ready",
      items: visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
      sponsored: visible.filter((item) => item.sponsored),
      total: visible.length,
      page,
      pages,
    };
  } catch {
    return {
      status: "error",
      message:
        "We couldn’t load the packages. Your search preferences are preserved. Please try again.",
    };
  }
}
export async function comparisonPackages(
  repository: PublicPackageRepository,
  search: PackageSearch,
  now = new Date().toISOString(),
) {
  const source = await repository.candidates();
  if (source.status !== "ready" || !source.complete || search.issues.length)
    return [];
  return search.compare.flatMap((id) => {
    const item = source.items.find((p) => p.id === id);
    if (!item) return [];
    const result = publicPackage(
      item,
      {
        ...search,
        destination: "",
        departure: "",
        minBudget: null,
        maxBudget: null,
        minDays: null,
        maxDays: null,
        interests: [],
        type: "",
      },
      now,
      source.policy,
    );
    return result ? [result] : [];
  });
}
