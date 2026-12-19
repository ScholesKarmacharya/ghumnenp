// Synthetic inventory for unit tests and the NODE_ENV=development preview ONLY.
// Never imported by a production/public package repository.
import photo from "../../../public/images/home/langtang-sunset.webp";
import type {
  PackageCandidate,
  PublicPackageRepository,
} from "@/features/packages/contracts";
export const DEMO_NOW = "2026-10-20T12:00:00.000Z";
export function demoPackage(index = 0): PackageCandidate {
  const id = `demo-package-${index + 1}`,
    revisionId = `demo-revision-${index + 1}`;
  return {
    id,
    revisionId,
    slug: `demo-mustang-${index + 1}`,
    title: `Demonstration Mustang journey ${index + 1}`,
    agency: {
      id: `demo-agency-${index % 10}`,
      slug: `demo-agency-${index % 10}`,
      name: `Demonstration agency ${(index % 10) + 1}`,
      verified: false,
    },
    description:
      "Synthetic itinerary for testing destination search, group pricing and comparison. This is not an agency offer.",
    destinations: [
      { id: "demo-pokhara", slug: "pokhara", name: "Pokhara", aliases: [] },
      {
        id: "demo-mustang",
        slug: "mustang",
        name: "Mustang",
        aliases: ["upper-mustang"],
      },
    ],
    origins: [index % 3 === 0 ? "kathmandu" : "pokhara"],
    interests: ["heritage", "trekking"],
    style: "overland",
    days: 5 + (index % 3),
    nights: 4 + (index % 3),
    minTravelers: 1,
    maxTravelers: 12,
    inclusions: [
      "Demonstration transport inclusion",
      "Demonstration accommodation inclusion",
    ],
    exclusions: ["Demonstration personal expenses"],
    necessaryExclusionsUnpriced: false,
    cancellationTerms: null,
    media: [
      {
        image: photo,
        alt: "Illustrative Langtang National Park photograph, not a photograph of this synthetic Mustang package",
        credit:
          "Illustrative only: Sunset in the Himalayas © Sergey Pesterev / Wikimedia Commons · CC BY-SA 4.0. Resized/cropped. Not package photography.",
      },
    ],
    itinerary: Array.from({ length: 5 + (index % 3) }, (_, day) => ({
      day: day + 1,
      title: `Demonstration itinerary day ${day + 1}`,
      notes:
        "Synthetic planning notes. No real tour operates from this fixture.",
    })),
    reconfirmedAt: "2026-10-19T12:00:00.000Z",
    reconfirmedRevisionId: revisionId,
    eligibility: {
      agencyApproved: true,
      agencyActive: true,
      subscriptionActive: true,
      canPublish: true,
      planActive: true,
      quotaResolved: true,
      startsAt: "2026-10-01T00:00:00.000Z",
      endsAt: "2027-10-01T00:00:00.000Z",
      packageState: "published",
      revisionApproved: true,
      destinationsPublished: true,
    },
    priceRules: [
      {
        id: `demo-rule-${index}`,
        basis: index % 2 ? "per_group" : "per_person",
        baseMinor: (10000 + index * 1000) * 100,
        minTravelers: 1,
        maxTravelers: 12,
        salesFrom: "2026-10-01T00:00:00.000Z",
        salesUntil: "2027-10-01T00:00:00.000Z",
        travelFrom: null,
        travelUntil: null,
        fees: [
          {
            label: "Demonstration mandatory group charge",
            classification: "mandatory",
            amountMinor: 60000,
            unit: "group",
            frequency: "trip",
          },
        ],
      },
    ],
    availability: [
      {
        kind: "operating_window",
        startsOn: "2026-11-01",
        endsOn: "2026-12-31",
        status: "open",
        remaining: 10,
        confirmedAt: "2026-10-19T12:00:00.000Z",
      },
    ],
    sponsorship:
      index === 0
        ? {
            startsAt: "2026-10-01T00:00:00.000Z",
            endsAt: "2026-11-01T00:00:00.000Z",
            entitled: true,
            surface: "package_search",
          }
        : null,
  };
}
const PRIVATE_FIXTURE_TEXT = "PRIVATE FIXTURE MUST NOT RENDER";
const LONG_CARD_DESCRIPTION =
  "Long factual description of a synthetic demonstration journey. ".repeat(20);
const LONG_DETAIL_DESCRIPTION = `${"Synthetic long-form description for reflow testing at enlarged text sizes. ".repeat(16)}End of the synthetic description.`;
const GALLERY_CREDIT =
  "Illustrative only: Sunset in the Himalayas © Sergey Pesterev / Wikimedia Commons · CC BY-SA 4.0. Resized/cropped. Not package photography.";

// Scenario transforms for browser QA. Each mode reshapes the synthetic
// candidates so honest fallbacks, eligibility boundaries and incomplete
// quotes can be exercised without live data.
function applyScenario(
  pkg: PackageCandidate,
  index: number,
  mode: string,
): PackageCandidate {
  const first = index === 0;
  const second = index === 1;
  const makeIneligible = (how: "draft" | "inactive" | "group") => {
    if (how === "draft") pkg.eligibility.packageState = "draft";
    if (how === "inactive") pkg.eligibility.agencyActive = false;
    if (how === "group") pkg.maxTravelers = 2;
    pkg.description = `${pkg.description} ${PRIVATE_FIXTURE_TEXT}`;
  };
  switch (mode) {
    case "missing-images":
      pkg.media = [];
      break;
    case "card-empty-content":
      pkg.title = "";
      pkg.agency = { ...pkg.agency, name: "" };
      pkg.destinations = [];
      pkg.description = "";
      pkg.origins = [];
      pkg.inclusions = [];
      pkg.exclusions = [];
      pkg.media = [];
      break;
    case "card-long-content":
      pkg.title = `Long factual title ${index + 1}`;
      pkg.description = LONG_CARD_DESCRIPTION;
      pkg.inclusions = [
        "Demonstration transport inclusion",
        "Demonstration transport inclusion",
      ];
      break;
    case "detail-gallery":
      if (first) {
        pkg.media = [
          pkg.media[0]!,
          {
            image: photo,
            alt: "Illustrative Langtang National Park photograph, not a photograph of this synthetic Mustang package",
            credit: GALLERY_CREDIT,
          },
          {
            image: photo,
            alt: "Illustrative Langtang National Park photograph, not a photograph of this synthetic Mustang package",
            credit: GALLERY_CREDIT,
          },
        ];
      }
      break;
    case "detail-missing":
      if (first) {
        pkg.media = [];
        pkg.destinations = [];
        pkg.description = "";
        pkg.agency = { ...pkg.agency, name: "" };
        pkg.origins = [];
        pkg.inclusions = [];
        pkg.exclusions = [];
        pkg.itinerary = [];
        pkg.cancellationTerms = null;
      } else {
        pkg.eligibility.packageState = "draft";
      }
      break;
    case "detail-self-only":
      if (!first) pkg.eligibility.packageState = "draft";
      break;
    case "detail-long":
      if (first) {
        pkg.description = LONG_DETAIL_DESCRIPTION;
        pkg.inclusions = ["Demonstration transport inclusion"];
        // No blur placeholder: the reflow spec asserts no data-image style.
        pkg.media = [
          {
            image: {
              src: photo.src,
              width: photo.width,
              height: photo.height,
            },
            alt: "Illustrative Langtang National Park photograph, not a photograph of this synthetic Mustang package",
            credit: GALLERY_CREDIT,
          },
        ];
      }
      break;
    case "detail-extended-policy":
      if (first) pkg.reconfirmedAt = "2026-09-05T12:00:00.000Z";
      break;
    case "detail-strict-policy":
      if (first) pkg.reconfirmedAt = "2026-10-01T12:00:00.000Z";
      break;
    case "detail-draft":
      if (first) pkg.eligibility.packageState = "draft";
      break;
    case "detail-paused":
      if (first) pkg.eligibility.packageState = "paused";
      break;
    case "detail-archived":
      if (first) pkg.eligibility.packageState = "archived";
      break;
    case "detail-inactive-agency":
      if (first) pkg.eligibility.agencyActive = false;
      break;
    case "detail-expired-subscription":
      if (first) pkg.eligibility.subscriptionActive = false;
      break;
    case "detail-unapproved":
      if (first) pkg.eligibility.agencyApproved = false;
      break;
    case "comparison-boundaries":
      if (index === 0) makeIneligible("inactive");
      if (index === 1) makeIneligible("draft");
      if (index === 2) makeIneligible("group");
      break;
    case "comparison-missing":
      if (first || second) {
        pkg.agency = { ...pkg.agency, name: "" };
        pkg.destinations = [];
        pkg.origins = [];
        pkg.inclusions = [];
        pkg.exclusions = [];
        pkg.media = [];
        pkg.necessaryExclusionsUnpriced = true;
        if (first) {
          pkg.priceRules = pkg.priceRules.map((rule) => ({
            ...rule,
            fees: rule.fees.map((fee) => ({ ...fee, amountMinor: null })),
          }));
        }
      }
      break;
    default:
      break;
  }
  return pkg;
}

type CuratedSpec = {
  agency: string;
  agencySlug: string;
  slug: string;
  title: string;
  description: string;
  destinations: readonly string[];
  origins: readonly string[];
  interests: readonly string[];
  style: string;
  days: number;
  nights: number;
  basis: "per_person" | "per_group";
  baseNpr: number;
  feeNpr: number;
  exclusionsUnpriced?: boolean;
  inclusions: readonly string[];
  itineraryTitles: readonly string[];
};

const DESTINATION_NAMES: Record<string, string> = {
  mustang: "Mustang",
  pokhara: "Pokhara",
  chitwan: "Chitwan",
  langtang: "Langtang",
  everest: "Everest",
  bandipur: "Bandipur",
  rara: "Rara",
  annapurna: "Annapurna",
};

// Six additional synthetic agencies with twelve realistic demo packages.
// The three Mustang trips run 4–5 days from three different agencies so a
// Mustang + duration search filters to a credible shortlist.
const CURATED_PACKAGES: readonly CuratedSpec[] = [
  {
    agency: "Himalayan Trailblazers",
    agencySlug: "demo-agency-10",
    slug: "mustang-jomsom-muktinath-explorer",
    title: "Jomsom to Muktinath Explorer",
    description:
      "Fly into Jomsom and follow the Kali Gandaki corridor through Kagbeni to the temple town of Muktinath, with village walks and orchard stays.",
    destinations: ["mustang"],
    origins: ["kathmandu"],
    interests: ["heritage", "monasteries"],
    style: "overland",
    days: 4,
    nights: 3,
    basis: "per_person",
    baseNpr: 32000,
    feeNpr: 400,
    inclusions: [
      "Kathmandu–Jomsom flights (synthetic)",
      "Licensed local guide",
      "Teahouse stays with breakfast",
      "Mustang entry permits (synthetic)",
    ],
    itineraryTitles: [
      "Kathmandu to Jomsom flight and Kagbeni walk",
      "Kagbeni to Muktinath temple circuit",
      "Marpha village and apple orchards",
      "Sunrise return flight to Pokhara",
    ],
  },
  {
    agency: "Mustang Heritage Treks",
    agencySlug: "demo-agency-11",
    slug: "mustang-lower-kali-gandaki-culture",
    title: "Lower Kali Gandaki Cultural Trail",
    description:
      "A slower heritage-focused journey through Lower Mustang's Thakali and Tibetan-influenced villages, monasteries and river settlements.",
    destinations: ["mustang"],
    origins: ["pokhara"],
    interests: ["heritage", "monasteries"],
    style: "culture",
    days: 5,
    nights: 4,
    basis: "per_group",
    baseNpr: 185000,
    feeNpr: 600,
    inclusions: [
      "Private jeep from Pokhara (synthetic)",
      "Heritage lodges with breakfast",
      "Village and monastery guided walks",
      "All listed permits (synthetic)",
    ],
    itineraryTitles: [
      "Pokhara drive to Tatopani hot springs",
      "Tatopani to Kalopani village walk",
      "Kalopani to Marpha orchard villages",
      "Marpha to Kagbeni old town",
      "Kagbeni monastery morning and return drive",
    ],
  },
  {
    agency: "Annapurna Foothills Travel",
    agencySlug: "demo-agency-12",
    slug: "mustang-kagbeni-muktinath-trek",
    title: "Kagbeni to Muktinath Trek",
    description:
      "A classic five-day trekking route from Kagbeni to Muktinath with high-desert landscapes, prayer wheels and Himalayan viewpoints.",
    destinations: ["mustang"],
    origins: ["kathmandu"],
    interests: ["trekking", "monasteries"],
    style: "trek",
    days: 5,
    nights: 4,
    basis: "per_person",
    baseNpr: 38500,
    feeNpr: 600,
    exclusionsUnpriced: true,
    inclusions: [
      "Kathmandu–Jomsom flights (synthetic)",
      "Trekking guide and porter (synthetic)",
      "Teahouse accommodation",
      "Trekking permits (synthetic)",
    ],
    itineraryTitles: [
      "Fly to Jomsom and trek to Kagbeni",
      "Kagbeni to Jharkot ridge village",
      "Jharkot to Muktinath plateau",
      "Muktinath temples and summit viewpoint",
      "Descend to Jomsom and fly out",
    ],
  },
  {
    agency: "Chitwan Jungle Safari Co",
    agencySlug: "demo-agency-13",
    slug: "chitwan-jungle-safari-essentials",
    title: "Chitwan Jungle Safari Essentials",
    description:
      "A compact three-day introduction to Chitwan National Park with guided jungle walks, a canoe ride and a village cultural program.",
    destinations: ["chitwan"],
    origins: ["kathmandu"],
    interests: ["wildlife", "rivers"],
    style: "wildlife",
    days: 3,
    nights: 2,
    basis: "per_person",
    baseNpr: 24000,
    feeNpr: 300,
    inclusions: [
      "Park entry permits (synthetic)",
      "Naturalist guide for all activities",
      "Jungle walk and canoe safari",
      "Resort breakfasts (synthetic)",
    ],
    itineraryTitles: [
      "Drive Kathmandu to Sauraha and sunset walk",
      "Canoe ride and full-day jungle safari",
      "Village tour and midday departure",
    ],
  },
  {
    agency: "Chitwan Jungle Safari Co",
    agencySlug: "demo-agency-13",
    slug: "chitwan-canoe-and-safari-journey",
    title: "Chitwan Canoe and Safari Journey",
    description:
      "Four days combining river canoeing, jeep safari and birdwatching across the park's grasslands and sal forests.",
    destinations: ["chitwan"],
    origins: ["kathmandu"],
    interests: ["wildlife", "rivers"],
    style: "wildlife",
    days: 4,
    nights: 3,
    basis: "per_group",
    baseNpr: 150000,
    feeNpr: 400,
    inclusions: [
      "Park entry permits (synthetic)",
      "Private jeep safari",
      "Canoe and birdwatching sessions",
      "Naturalist guide throughout",
    ],
    itineraryTitles: [
      "Sauraha arrival and riverside sunset",
      "Rapti river canoe and gharial spotting",
      "Full-day jeep safari into the core zone",
      "Dawn birdwatching and departure",
    ],
  },
  {
    agency: "Langtang Valley Treks",
    agencySlug: "demo-agency-14",
    slug: "langtang-valley-trek",
    title: "Langtang Valley Trek",
    description:
      "Six days through Tamang villages and rhododendron forests to Kyanjin Gompa, beneath the Langtang Himal range.",
    destinations: ["langtang"],
    origins: ["kathmandu"],
    interests: ["trekking"],
    style: "trek",
    days: 6,
    nights: 5,
    basis: "per_person",
    baseNpr: 36000,
    feeNpr: 500,
    inclusions: [
      "Syabrubesi transport (synthetic)",
      "Trekking guide and teahouse stays",
      "Langtang National Park permit (synthetic)",
      "All listed breakfasts",
    ],
    itineraryTitles: [
      "Drive to Syabrubesi and riverside walk",
      "Syabrubesi to Lama Hotel forest trail",
      "Lama Hotel to Langtang village",
      "Langtang to Kyanjin Gompa",
      "Kyanjin viewpoint day hike",
      "Descend to Syabrubesi and drive out",
    ],
  },
  {
    agency: "Langtang Valley Treks",
    agencySlug: "demo-agency-14",
    slug: "everest-viewpoints-trek",
    title: "Everest Viewpoints Trek",
    description:
      "Eight days in the Khumbu to Namche Bazaar and Everest View Hotel viewpoints, with Sherpa village culture along the trail.",
    destinations: ["everest"],
    origins: ["kathmandu"],
    interests: ["trekking"],
    style: "trek",
    days: 8,
    nights: 7,
    basis: "per_person",
    baseNpr: 85000,
    feeNpr: 800,
    exclusionsUnpriced: true,
    inclusions: [
      "Kathmandu–Lukla flights (synthetic)",
      "Trekking guide and porter (synthetic)",
      "Teahouse accommodation with breakfast",
      "Sagarmatha permits (synthetic)",
    ],
    itineraryTitles: [
      "Fly to Lukla and trek to Phakding",
      "Phakding to Namche Bazaar",
      "Acclimatization hike above Namche",
      "Namche to Tengboche monastery",
      "Tengboche to Dingboche",
      "Dingboche viewpoint and rest day",
      "Return trek to Lukla",
      "Fly back to Kathmandu",
    ],
  },
  {
    agency: "Pokhara Lakeside Holidays",
    agencySlug: "demo-agency-15",
    slug: "pokhara-lakeside-short-escape",
    title: "Pokhara Lakeside Short Escape",
    description:
      "A relaxed three-day lakeside break with a Phewa Lake boat rental, World Peace Pagoda climb and old town walks.",
    destinations: ["pokhara"],
    origins: ["kathmandu"],
    interests: ["wellness", "rivers"],
    style: "wellness",
    days: 3,
    nights: 2,
    basis: "per_person",
    baseNpr: 18000,
    feeNpr: 200,
    inclusions: [
      "Kathmandu–Pokhara transport (synthetic)",
      "Lakeside hotel with breakfast",
      "Phewa Lake boat rental",
      "Guided old-town walk",
    ],
    itineraryTitles: [
      "Arrive Pokhara and lakeside sunset",
      "Peace Pagoda climb and boat return",
      "Old town heritage walk and departure",
    ],
  },
  {
    agency: "Pokhara Lakeside Holidays",
    agencySlug: "demo-agency-15",
    slug: "pokhara-and-ridge-villages-journey",
    title: "Pokhara and Ridge Villages Journey",
    description:
      "Five days pairing Pokhara's lake culture with ridge-top villages, sunrise viewpoints and Gurung homestay evenings.",
    destinations: ["pokhara", "bandipur"],
    origins: ["kathmandu"],
    interests: ["heritage", "wellness"],
    style: "culture",
    days: 5,
    nights: 4,
    basis: "per_group",
    baseNpr: 120000,
    feeNpr: 300,
    inclusions: [
      "Private vehicle throughout (synthetic)",
      "Village homestays with breakfast",
      "Sunrise viewpoint walks",
      "Local cultural guide",
    ],
    itineraryTitles: [
      "Pokhara lakeside arrival and boat ride",
      "Sarangkot sunrise and village walk",
      "Ridge trail to a Gurung village homestay",
      "Terrace walks and cooking experience",
      "Return to Pokhara and onward travel",
    ],
  },
  {
    agency: "Himalayan Trailblazers",
    agencySlug: "demo-agency-10",
    slug: "bandipur-heritage-weekend",
    title: "Bandipur Heritage Weekend",
    description:
      "Three days in Bandipur's preserved Newari bazaar with ridge-top sunrises, cave exploration and traditional food walks.",
    destinations: ["bandipur"],
    origins: ["kathmandu"],
    interests: ["heritage"],
    style: "culture",
    days: 3,
    nights: 2,
    basis: "per_person",
    baseNpr: 21000,
    feeNpr: 150,
    inclusions: [
      "Kathmandu–Bandipur transport (synthetic)",
      "Heritage hotel stay",
      "Guided bazaar and cave walks",
      "Traditional breakfast set (synthetic)",
    ],
    itineraryTitles: [
      "Drive to Bandipur and bazaar walk",
      "Sunrise ridge hike and cave visit",
      "Morning viewpoint and return",
    ],
  },
  {
    agency: "Mustang Heritage Treks",
    agencySlug: "demo-agency-11",
    slug: "rara-lake-wilderness-trek",
    title: "Rara Lake Wilderness Trek",
    description:
      "Six days to Nepal's largest lake through pine forests and remote Karnali villages in Rara National Park.",
    destinations: ["rara"],
    origins: ["kathmandu"],
    interests: ["trekking", "monasteries"],
    style: "trek",
    days: 6,
    nights: 5,
    basis: "per_person",
    baseNpr: 54000,
    feeNpr: 600,
    exclusionsUnpriced: true,
    inclusions: [
      "Nepalgunj flights and jeep (synthetic)",
      "Camping-supported trekking crew",
      "Park permits (synthetic)",
      "All listed meals on trek (synthetic)",
    ],
    itineraryTitles: [
      "Fly west and jeep to the trailhead",
      "Trailhead village to higher campsite",
      "Forest ridge walk toward the lake",
      "Arrive Rara Lake shore",
      "Lake circuit and village monasteries",
      "Return journey west",
    ],
  },
  {
    agency: "Annapurna Foothills Travel",
    agencySlug: "demo-agency-12",
    slug: "annapurna-sanctuary-trek",
    title: "Annapurna Sanctuary Trek",
    description:
      "Seven days into the Annapurna amphitheatre through rhododendron forests, Gurung villages and the Modi Khola gorge.",
    destinations: ["annapurna"],
    origins: ["pokhara"],
    interests: ["trekking"],
    style: "trek",
    days: 7,
    nights: 6,
    basis: "per_person",
    baseNpr: 46000,
    feeNpr: 600,
    inclusions: [
      "Pokhara trailhead transport (synthetic)",
      "Trekking guide and teahouse stays",
      "Annapurna permits (synthetic)",
      "Hot springs visit",
    ],
    itineraryTitles: [
      "Drive to trailhead and forest walk",
      "Riverside trail to Sinuwa",
      "Sinuwa to Deurali forest camp",
      "Deurali to Annapurna Base Camp",
      "Sunrise at base camp and descend",
      "Lower valley villages and hot springs",
      "Return to Pokhara",
    ],
  },
] as const;

function curatedPackage(spec: CuratedSpec, position: number): PackageCandidate {
  const n = position + 13,
    id = `demo-package-${n}`,
    revisionId = `demo-revision-${n}`;
  return {
    id,
    revisionId,
    slug: spec.slug,
    title: spec.title,
    agency: {
      id: spec.agencySlug,
      slug: spec.agencySlug,
      name: spec.agency,
      verified: false,
    },
    description: spec.description,
    destinations: spec.destinations.map((slug) => ({
      id: `demo-dest-${slug}`,
      slug,
      name: DESTINATION_NAMES[slug] ?? slug,
      aliases: [],
    })),
    origins: [...spec.origins],
    interests: [...spec.interests],
    style: spec.style,
    days: spec.days,
    nights: spec.nights,
    minTravelers: 1,
    maxTravelers: 12,
    inclusions: [...spec.inclusions],
    exclusions: ["Demonstration personal expenses"],
    necessaryExclusionsUnpriced: spec.exclusionsUnpriced ?? false,
    cancellationTerms: null,
    media: [
      {
        image: photo,
        alt: "Illustrative Himalayan landscape photograph for this synthetic demonstration package",
        credit: GALLERY_CREDIT,
      },
    ],
    itinerary: spec.itineraryTitles.map((title, i) => ({
      day: i + 1,
      title,
      notes:
        "Synthetic planning notes. No real tour operates from this fixture.",
    })),
    reconfirmedAt: "2026-10-20T08:00:00.000Z",
    reconfirmedRevisionId: revisionId,
    eligibility: {
      agencyApproved: true,
      agencyActive: true,
      subscriptionActive: true,
      canPublish: true,
      planActive: true,
      quotaResolved: true,
      startsAt: "2026-10-01T00:00:00.000Z",
      endsAt: "2027-10-01T00:00:00.000Z",
      packageState: "published",
      revisionApproved: true,
      destinationsPublished: true,
    },
    priceRules: [
      {
        id: `demo-rule-${n - 1}`,
        basis: spec.basis,
        baseMinor: spec.baseNpr * 100,
        minTravelers: 1,
        maxTravelers: 12,
        salesFrom: "2026-10-01T00:00:00.000Z",
        salesUntil: "2027-10-01T00:00:00.000Z",
        travelFrom: null,
        travelUntil: null,
        fees: [
          {
            label: "Demonstration mandatory group charge",
            classification: "mandatory",
            amountMinor: spec.feeNpr * 100,
            unit: "group",
            frequency: "trip",
          },
        ],
      },
    ],
    availability: [
      {
        kind: "operating_window",
        startsOn: "2026-11-01",
        endsOn: "2027-03-31",
        status: "open",
        remaining: 8,
        confirmedAt: "2026-10-18T12:00:00.000Z",
      },
    ],
    sponsorship: null,
  };
}

function scenarioPolicy(mode: string) {
  if (mode === "detail-extended-policy") return { reconfirmationDays: 90 };
  if (mode === "detail-strict-policy") return { reconfirmationDays: 7 };
  return { reconfirmationDays: 30 };
}

export function demoRepository(mode = ""): PublicPackageRepository {
  return {
    async candidates() {
      if (mode === "error")
        throw new Error("Synthetic internal error, never expose this text");
      return {
        status: "ready",
        complete: true,
        policy: scenarioPolicy(mode),
        items:
          mode === "empty"
            ? []
            : [
                ...Array.from({ length: 12 }, (_, i) =>
                  applyScenario(demoPackage(i), i, mode),
                ),
                ...CURATED_PACKAGES.map((spec, i) =>
                  applyScenario(curatedPackage(spec, i), i + 12, mode),
                ),
              ],
      };
    },
  };
}
