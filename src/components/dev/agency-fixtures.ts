// Imported only after the development route's hard environment guard.
import type { PublicAgencyProfile } from "@/features/discovery/agencies";
import { demoPackage, DEMO_NOW } from "./marketplace-fixtures";
import { publicPackage } from "@/features/search/service";
import { normalizePackageSearch } from "@/features/search/query";
export function agencyDemonstration(slug: string) {
  if (!/^demo-agency-[0-9]$/.test(slug)) return null;
  const index = Number(slug.at(-1));
  const candidate = demoPackage(index);
  const item = publicPackage(
    candidate,
    normalizePackageSearch({}, "2026-10-20"),
    DEMO_NOW,
    { reconfirmationDays: 30 },
  );
  const profile: PublicAgencyProfile = {
    slug,
    name: candidate.agency.name,
    description:
      "Synthetic agency profile for local layout and navigation testing only. This is not a real business or a live offer.",
    officeLocation: null,
    specializations: [
      "Demonstration walking journeys",
      "Demonstration cultural planning",
    ],
    verification: { status: "unavailable" },
    contacts: {},
    reviews: { status: "unavailable" },
  };
  return { profile, packages: item ? [item] : [] };
}
