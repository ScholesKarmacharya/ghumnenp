import type { StaticImageData } from "next/image";

export type Destination = {
  id: string;
  slug: string;
  name: string;
  aliases: readonly string[];
};
export type EligibilityPolicy = { reconfirmationDays: number };
// Provisional V1 default for pure local callers. A live repository must return
// the effective hosted setting with its candidate set.
export const V1_ELIGIBILITY_POLICY: EligibilityPolicy = {
  reconfirmationDays: 30,
};
export type Fee = {
  label: string;
  classification: "included" | "mandatory" | "optional";
  amountMinor: number | null;
  unit: "person" | "group";
  frequency: "trip" | "day" | "night";
};
export type PriceRule = {
  id: string;
  basis: "per_person" | "per_group";
  baseMinor: number;
  minTravelers: number;
  maxTravelers: number;
  salesFrom: string;
  salesUntil: string;
  travelFrom: string | null;
  travelUntil: string | null;
  fees: readonly Fee[];
};
export type Availability = {
  kind: "fixed_departure" | "operating_window";
  startsOn: string;
  endsOn: string;
  status: "open" | "on_request" | "closed" | "sold_out";
  remaining: number | null;
  confirmedAt: string | null;
};
export type PublicAgency = {
  id: string;
  slug: string;
  name: string;
  verified: boolean;
};
// Internal candidate contract. Never serialize eligibility/entitlement records to a client.
export type PackageCandidate = {
  id: string;
  slug: string;
  revisionId: string;
  agency: PublicAgency;
  title: string;
  description: string;
  destinations: readonly Destination[];
  origins: readonly string[];
  interests: readonly string[];
  style: string;
  days: number;
  nights: number;
  minTravelers: number;
  maxTravelers: number;
  inclusions: readonly string[];
  exclusions: readonly string[];
  necessaryExclusionsUnpriced: boolean;
  cancellationTerms: string | null;
  media: readonly { image: StaticImageData; alt: string; credit: string }[];
  itinerary: readonly { day: number; title: string; notes: string }[];
  reconfirmedAt: string;
  reconfirmedRevisionId: string;
  eligibility: {
    agencyApproved: boolean;
    agencyActive: boolean;
    subscriptionActive: boolean;
    canPublish: boolean;
    planActive: boolean;
    quotaResolved: boolean;
    startsAt: string;
    endsAt: string;
    packageState: "published" | "draft" | "paused" | "archived";
    revisionApproved: boolean;
    destinationsPublished: boolean;
  };
  priceRules: readonly PriceRule[];
  availability: readonly Availability[];
  sponsorship: {
    startsAt: string;
    endsAt: string;
    entitled: boolean;
    surface: "package_search";
  } | null;
};
export type Quote =
  | {
      complete: true;
      totalMinor: number;
      currency: "NPR";
      basis: PriceRule["basis"];
      baseMinor: number;
      fees: readonly Fee[];
      ruleId: string;
      travelers: number;
      wholeTripBudgetKnown: boolean;
    }
  | { complete: false; reason: string };
export type PublicPackage = Pick<
  PackageCandidate,
  | "id"
  | "slug"
  | "revisionId"
  | "agency"
  | "title"
  | "description"
  | "destinations"
  | "origins"
  | "interests"
  | "style"
  | "days"
  | "nights"
  | "minTravelers"
  | "maxTravelers"
  | "inclusions"
  | "exclusions"
  | "cancellationTerms"
  | "media"
  | "itinerary"
  | "reconfirmedAt"
> & {
  quote: Quote;
  availabilityLabel: string;
  sponsored: boolean;
  matchExplanation: readonly string[];
};
export type Readiness = {
  ready: false;
  reason: "database_not_verified";
  message: string;
};
export type SearchResult =
  | { status: "unavailable"; message: string }
  | { status: "invalid"; issues: readonly string[] }
  | { status: "error"; message: string }
  | {
      status: "ready";
      items: readonly PublicPackage[];
      sponsored: readonly PublicPackage[];
      total: number;
      page: number;
      pages: number;
    };

export interface PublicPackageRepository {
  // Must return an exhaustive eligible candidate set or declare incompleteness.
  // The current SQL catalog's 100-row cap cannot fulfill this contract yet.
  candidates(): Promise<
    | {
        status: "ready";
        items: readonly PackageCandidate[];
        complete: boolean;
        policy: EligibilityPolicy;
      }
    | { status: "unavailable"; message: string }
  >;
}

export type InquiryRequest = {
  packageId: string;
  travelers: number;
  startsOn: string;
  name: string;
  email?: string;
  phone?: string;
  message?: string;
  consentVersion: string;
  requestId: string;
};
export type InquiryResult =
  | { status: "unavailable"; message: string }
  | { status: "accepted"; id: string };
