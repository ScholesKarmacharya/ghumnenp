// Travel Alerts: derived locally from real device events plus clearly
// labelled development fixtures for backend-dependent scenarios.
// Nothing is emailed, texted or pushed from the browser.
import type { TravelMemory } from "@/features/experiences/passport";

export const notificationKinds = [
  "packages",
  "together",
  "challenge",
  "passport",
  "journal",
] as const;
export type NotificationKind = (typeof notificationKinds)[number];

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  href: string;
  createdAt: string; // ISO date-time
  source: "local" | "fixture";
};

export type NotificationPreferences = {
  enabled: Record<NotificationKind, boolean>;
  frequency: "instant" | "daily" | "weekly";
  quietStart: string; // HH:MM or ""
  quietEnd: string; // HH:MM or ""
};

export const defaultNotificationPreferences: NotificationPreferences = {
  enabled: {
    packages: true,
    together: true,
    challenge: true,
    passport: true,
    journal: true,
  },
  frequency: "instant",
  quietStart: "",
  quietEnd: "",
};

export function parseNotificationPreferences(
  raw: string | null,
): NotificationPreferences {
  if (!raw) return defaultNotificationPreferences;
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object")
      return defaultNotificationPreferences;
    const record = data as Record<string, unknown>;
    const enabled = { ...defaultNotificationPreferences.enabled };
    if (record.enabled && typeof record.enabled === "object") {
      for (const kind of notificationKinds) {
        const value = (record.enabled as Record<string, unknown>)[kind];
        if (typeof value === "boolean") enabled[kind] = value;
      }
    }
    const frequency =
      record.frequency === "daily" || record.frequency === "weekly"
        ? record.frequency
        : "instant";
    const time = (value: unknown) =>
      typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
        ? value
        : "";
    return {
      enabled,
      frequency,
      quietStart: time(record.quietStart),
      quietEnd: time(record.quietEnd),
    };
  } catch {
    return defaultNotificationPreferences;
  }
}

export type NotificationSources = {
  memories: readonly TravelMemory[];
  visitedDistricts: readonly string[];
  challengeCompletedDays: ReadonlySet<string>;
  today: string; // YYYY-MM-DD
  nowIso: string;
  savedDestinationSlugs: readonly string[];
  togetherTrips: readonly { id: string; title: string; start: string }[];
  distribution: "development";
};

/** Derive notifications from genuine local records. IDs are stable per
 * event so read/dismiss state survives refreshes. */
export function deriveNotifications(
  sources: NotificationSources,
): AppNotification[] {
  const items: AppNotification[] = [];
  const today = sources.today;

  // Journal: anniversaries and fresh memories.
  for (const memory of sources.memories) {
    const anniversary =
      memory.date.slice(5) === today.slice(5) &&
      memory.date.slice(0, 4) !== today.slice(0, 4);
    if (anniversary) {
      items.push({
        id: `journal-anniversary-${memory.id}`,
        kind: "journal",
        title: "A memory from this day",
        body: `${memory.title} in ${memory.destination} was ${Number(today.slice(0, 4)) - Number(memory.date.slice(0, 4))} year(s) ago today. Revisit it in your journal.`,
        href: "/passport/journal",
        createdAt: `${today}T08:00:00.000Z`,
        source: "local",
      });
    }
  }
  if (sources.memories.length > 0) {
    const latest = [...sources.memories].sort((a, b) =>
      b.date.localeCompare(a.date),
    )[0]!;
    items.push({
      id: `journal-latest-${latest.id}`,
      kind: "journal",
      title: "Your latest memory",
      body: `${latest.title} · ${latest.destination} (${latest.date})`,
      href: "/passport/journal",
      createdAt: `${latest.date}T09:00:00.000Z`,
      source: "local",
    });
  }

  // Challenge: today's five questions waiting, and monthly availability.
  if (!sources.challengeCompletedDays.has(today)) {
    items.push({
      id: `challenge-daily-${today}`,
      kind: "challenge",
      title: "Today's five questions are ready",
      body: "Answer the daily Challenge to keep your streak and earn GP.",
      href: "/challenge",
      createdAt: `${today}T07:00:00.000Z`,
      source: "local",
    });
  }
  const monthStart = `${today.slice(0, 7)}-01`;
  const monthlyDone = [...sources.challengeCompletedDays].some((day) =>
    day.startsWith(monthStart),
  );
  if (!monthlyDone) {
    items.push({
      id: `challenge-monthly-${today.slice(0, 7)}`,
      kind: "challenge",
      title: "Monthly Challenge is open",
      body: "This month's longer Challenge set is available — GP rewards apply.",
      href: "/challenge/monthly",
      createdAt: `${today}T07:05:00.000Z`,
      source: "local",
    });
  }

  // Passport: milestone celebrations, derived from real counts.
  const districtCount = sources.visitedDistricts.length;
  for (const milestone of [1, 5, 10, 25]) {
    if (districtCount >= milestone) {
      items.push({
        id: `passport-districts-${milestone}`,
        kind: "passport",
        title: `${milestone} district${milestone === 1 ? "" : "s"} explored`,
        body: `Your passport records ${districtCount} self-recorded district(s) so far.`,
        href: "/passport",
        createdAt: `${today}T08:30:00.000Z`,
        source: "local",
      });
      break;
    }
  }

  // Together: trips starting soon (within 45 days).
  for (const trip of sources.togetherTrips) {
    const daysUntil = Math.round(
      (Date.parse(trip.start) - Date.parse(today)) / 86_400_000,
    );
    if (daysUntil >= 0 && daysUntil <= 45) {
      items.push({
        id: `together-start-${trip.id}`,
        kind: "together",
        title: `Trip starting soon: ${trip.title}`,
        body: `Preferred start ${trip.start} is in ${daysUntil} day(s). Review the itinerary and budget together.`,
        href: `/together/${trip.id}/workspace`,
        createdAt: `${today}T09:00:00.000Z`,
        source: "local",
      });
    }
  }

  // Packages: new packages cannot be known locally. Only a clearly
  // labelled development fixture is emitted for saved destinations.
  if (sources.distribution === "development") {
    for (const slug of sources.savedDestinationSlugs.slice(0, 3)) {
      items.push({
        id: `fixture-package-${slug}`,
        kind: "packages",
        title: "Development fixture: package alert preview",
        body: `Fixture only — live package matching is not connected yet. This shows how an alert for ${slug} would read.`,
        href: "/packages",
        createdAt: `${today}T06:00:00.000Z`,
        source: "fixture",
      });
    }
  }

  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function filterNotifications(
  items: readonly AppNotification[],
  filter: "all" | "unread" | NotificationKind,
  readIds: ReadonlySet<string>,
): AppNotification[] {
  return items.filter((item) => {
    if (filter === "unread") return !readIds.has(item.id);
    if (filter === "all") return true;
    return item.kind === filter;
  });
}

export function isWithinQuietHours(
  prefs: NotificationPreferences,
  now: Date,
): boolean {
  const { quietStart, quietEnd } = prefs;
  if (!quietStart || !quietEnd || quietStart === quietEnd) return false;
  const current = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  return quietStart < quietEnd
    ? current >= quietStart && current < quietEnd
    : current >= quietStart || current < quietEnd;
}
