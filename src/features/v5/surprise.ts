// Surprise Me matching over the editorial destination catalog.
// Destinations are inspiration, never priced inventory: matching uses
// interests, suggested duration fit and unexplored status only.
import {
  destinations,
  type Destination,
} from "@/features/discovery/destinations";

export type SurprisePreferences = {
  departure: string;
  days: number;
  budgetPerPersonNpr: number;
  travelers: number;
  interests: readonly string[];
  unexploredOnly: boolean;
};

export type SurpriseMatch = {
  destination: Destination;
  reasons: string[];
  score: number;
};

/** Parse a suggested duration range from free-text catalog copy. */
export function parseDurationRange(text: string): { min: number; max: number } {
  const range = text.match(/(\d+)\s*[-–—]\s*(\d+)\s*days?/i);
  if (range) {
    const min = Number(range[1]);
    const max = Number(range[2]);
    return { min: Math.min(min, max), max: Math.max(min, max) };
  }
  const single = text.match(/(\d+)\s*days?/i);
  if (single) {
    const days = Number(single[1]);
    return { min: days, max: days };
  }
  if (/week or more/i.test(text)) return { min: 7, max: 30 };
  if (/weekend/i.test(text)) return { min: 2, max: 3 };
  return { min: 1, max: 30 };
}

export function rankSurpriseDestinations(
  prefs: SurprisePreferences,
  excludeSlugs: ReadonlySet<string>,
  visitedOrSavedSlugs: ReadonlySet<string>,
): SurpriseMatch[] {
  const matches: SurpriseMatch[] = [];
  for (const destination of destinations) {
    if (excludeSlugs.has(destination.slug)) continue;
    if (prefs.unexploredOnly && visitedOrSavedSlugs.has(destination.slug))
      continue;
    const reasons: string[] = [];
    let score = 0;
    const sharedInterests = destination.interests.filter((interest) =>
      prefs.interests.includes(interest),
    );
    if (sharedInterests.length) {
      score += sharedInterests.length * 20;
      reasons.push(`Matches your interest in ${sharedInterests.join(", ")}.`);
    }
    const range = parseDurationRange(destination.duration);
    const hasDurationData = /\d|week/i.test(destination.duration);
    if (!hasDurationData) {
      score += 10;
    } else if (prefs.days >= range.min && prefs.days <= range.max) {
      score += 30;
      reasons.push(
        `${destination.name} typically suits ${range.min === range.max ? `${range.min} days` : `${range.min}–${range.max} days`}, so your ${prefs.days} days fit well.`,
      );
    } else if (hasDurationData && prefs.days > range.max) {
      score += 8;
      reasons.push(
        `Your ${prefs.days} days give you extra room beyond the usual ${range.min}–${range.max} days here.`,
      );
    } else if (hasDurationData) {
      score += 2;
      reasons.push(
        `A shorter taster of ${destination.name}, with more to explore on a return trip.`,
      );
    }
    if (destination.seasons.length) {
      score += 5;
      reasons.push(`Popular in ${destination.seasons.join(", ")}.`);
    }
    if (!visitedOrSavedSlugs.has(destination.slug)) {
      score += 6;
      reasons.push("You have not explored or saved this one yet.");
    }
    reasons.push(
      `Suggested approach: ${destination.transport.split(".")[0]!.trim()}.`,
    );
    matches.push({ destination, reasons: reasons.slice(0, 4), score });
  }
  return matches.sort((a, b) => b.score - a.score);
}

export function pickSurpriseDestination(
  prefs: SurprisePreferences,
  excludeSlugs: ReadonlySet<string>,
  visitedOrSavedSlugs: ReadonlySet<string>,
  random: () => number = Math.random,
): SurpriseMatch | null {
  const ranked = rankSurpriseDestinations(
    prefs,
    excludeSlugs,
    visitedOrSavedSlugs,
  );
  if (ranked.length === 0) return null;
  const best = ranked[0]!.score;
  const pool = ranked.filter((match) => match.score >= best - 15);
  const index = Math.min(pool.length - 1, Math.floor(random() * pool.length));
  return pool[index] ?? ranked[0]!;
}
