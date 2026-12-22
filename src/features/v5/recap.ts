// Ghumne Wrapped statistics: computed only from real local records.
// Lifetime figures and period figures are kept strictly separate, and
// self-recorded travel is never presented as verified travel.
import { districtById } from "@/features/experiences/districts";
import type { TravelMemory } from "@/features/experiences/passport";
import type { ChallengeRecords } from "@/features/experiences/challenge";
import { pointsFor, correctCount } from "@/features/experiences/challenge";

export type RecapPeriod =
  | { kind: "trip"; memoryId: string }
  | { kind: "season"; label: string; from: string; to: string }
  | { kind: "annual"; year: number };

export type RecapStats = {
  districtsExplored: number;
  provincesExplored: number;
  passportStamps: number;
  journalMemories: number;
  completedTrips: number;
  travelDays: number;
  mostVisitedDestination: string | null;
  challengeDays: number;
  challengePoints: number;
  hasHistory: boolean;
};

function inPeriod(date: string, from: string, to: string) {
  return date >= from && date <= to;
}

export function computeRecapStats(args: {
  memories: readonly TravelMemory[];
  visits: readonly string[];
  challenge: ChallengeRecords;
  period: RecapPeriod;
}): RecapStats {
  const { memories, visits, challenge, period } = args;
  const visitedDistricts = new Set([
    ...visits,
    ...memories.map((memory) => memory.district),
  ]);

  let scopedMemories: TravelMemory[];
  let scopedChallengeDays = 0;
  let scopedChallengePoints = 0;
  const allChallengeDays = challenge.attempts.filter(
    (attempt) => attempt.completedAt !== null,
  ).length;
  if (period.kind === "trip") {
    const memory = memories.find((m) => m.id === period.memoryId);
    scopedMemories = memory ? [memory] : [];
    scopedChallengeDays = 0;
    scopedChallengePoints = 0;
  } else {
    const from =
      period.kind === "annual" ? `${period.year}-01-01` : period.from;
    const to = period.kind === "annual" ? `${period.year}-12-31` : period.to;
    scopedMemories = memories.filter((m) => inPeriod(m.date, from, to));
    const scopedAttempts = challenge.attempts.filter(
      (attempt) =>
        attempt.completedAt !== null && inPeriod(attempt.day, from, to),
    );
    scopedChallengeDays = scopedAttempts.length;
    scopedChallengePoints = scopedAttempts.reduce(
      (sum, attempt) => sum + pointsFor(correctCount(attempt)),
      0,
    );
  }

  const scopedDistricts = new Set(scopedMemories.map((m) => m.district));
  const scopedProvinces = new Set(
    scopedMemories
      .map((m) => districtById(m.district)?.province)
      .filter(Boolean),
  );

  const destinationCounts = new Map<string, number>();
  for (const memory of scopedMemories) {
    destinationCounts.set(
      memory.destination,
      (destinationCounts.get(memory.destination) ?? 0) + 1,
    );
  }
  let mostVisited: string | null = null;
  let highest = 0;
  for (const [name, count] of destinationCounts) {
    if (count > highest) {
      highest = count;
      mostVisited = name;
    }
  }

  const travelDays = new Set(scopedMemories.map((m) => m.date)).size;

  if (period.kind === "trip") {
    return {
      districtsExplored: scopedDistricts.size,
      provincesExplored: scopedProvinces.size,
      passportStamps: visitedDistricts.size,
      journalMemories: scopedMemories.length,
      completedTrips: scopedMemories.length,
      travelDays,
      mostVisitedDestination: mostVisited,
      challengeDays: scopedChallengeDays,
      challengePoints: scopedChallengePoints,
      hasHistory: scopedMemories.length > 0,
    };
  }

  return {
    districtsExplored: scopedDistricts.size,
    provincesExplored: scopedProvinces.size,
    passportStamps: visitedDistricts.size,
    journalMemories: scopedMemories.length,
    completedTrips: scopedMemories.length,
    travelDays,
    mostVisitedDestination: mostVisited,
    challengeDays: scopedChallengeDays,
    challengePoints: scopedChallengePoints,
    hasHistory:
      scopedMemories.length > 0 ||
      scopedChallengeDays > 0 ||
      (period.kind === "annual" &&
        (allChallengeDays > 0 || visitedDistricts.size > 0)),
  };
}

export type RecapSlide = {
  id: string;
  eyebrow: string;
  title: string;
  lines: readonly string[];
};

export function buildRecapSlides(
  stats: RecapStats,
  periodLabel: string,
): RecapSlide[] {
  const slides: RecapSlide[] = [
    {
      id: "intro",
      eyebrow: "Ghumne Wrapped",
      title: periodLabel,
      lines: ["Your travel story, told with your own records."],
    },
  ];
  if (stats.journalMemories > 0) {
    slides.push({
      id: "journeys",
      eyebrow: "Journeys",
      title: `${stats.completedTrips} ${stats.completedTrips === 1 ? "trip" : "trips"} recorded`,
      lines: [
        `${stats.travelDays} travel day${stats.travelDays === 1 ? "" : "s"} in your journal`,
        ...(stats.mostVisitedDestination
          ? [`Most visited: ${stats.mostVisitedDestination}`]
          : []),
      ],
    });
    slides.push({
      id: "places",
      eyebrow: "Places",
      title: `${stats.districtsExplored} district${stats.districtsExplored === 1 ? "" : "s"} explored`,
      lines: [
        `${stats.provincesExplored} of 7 provinces`,
        `${stats.passportStamps} passport stamps collected (lifetime)`,
      ],
    });
  }
  if (stats.challengeDays > 0) {
    slides.push({
      id: "challenge",
      eyebrow: "Challenge",
      title: `${stats.challengePoints} GP earned`,
      lines: [
        `${stats.challengeDays} daily challenge day${stats.challengeDays === 1 ? "" : "s"} completed in this period`,
      ],
    });
  }
  slides.push({
    id: "closing",
    eyebrow: "Ghumne",
    title: "Where to next?",
    lines: [
      "Your journey, your story — keep collecting districts and memories.",
    ],
  });
  return slides;
}
