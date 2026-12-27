"use client";

import { T } from "@/components/discovery/locale";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Icon } from "./icon";

export type RecentTrip = {
  id: string;
  title: string;
  agency: string;
  destinations: string;
  days: number;
  nights: number;
  href: string;
  viewedAt: number;
};

const STORAGE_KEY = "ghumne-recent-trips";
const MAX_RECENT = 6;

export function parseRecentTrips(raw: string | null): readonly RecentTrip[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const seen = new Set<string>();
    const trips: RecentTrip[] = [];
    for (const entry of data) {
      if (!entry || typeof entry !== "object") continue;
      const candidate = entry as Record<string, unknown>;
      const { id, title, agency, destinations, days, nights, href, viewedAt } =
        candidate;
      if (
        typeof id !== "string" ||
        !id ||
        typeof title !== "string" ||
        !title ||
        typeof agency !== "string" ||
        typeof destinations !== "string" ||
        typeof days !== "number" ||
        !Number.isInteger(days) ||
        typeof nights !== "number" ||
        !Number.isInteger(nights) ||
        typeof href !== "string" ||
        !href.startsWith("/") ||
        typeof viewedAt !== "number" ||
        !Number.isFinite(viewedAt) ||
        seen.has(id)
      )
        continue;
      seen.add(id);
      trips.push({
        id,
        title,
        agency,
        destinations,
        days,
        nights,
        href,
        viewedAt,
      });
    }
    return trips.sort((a, b) => b.viewedAt - a.viewedAt).slice(0, MAX_RECENT);
  } catch {
    return [];
  }
}

function readRecentTrips(): readonly RecentTrip[] {
  try {
    return parseRecentTrips(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
}

export function recordRecentTrip(trip: Omit<RecentTrip, "viewedAt">) {
  try {
    const next = parseRecentTrips(
      window.localStorage.getItem(STORAGE_KEY),
    ).filter((saved) => saved.id !== trip.id);
    const entry: RecentTrip = { ...trip, viewedAt: Date.now() };
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([entry, ...next].slice(0, MAX_RECENT)),
    );
  } catch {
    // Storage can be unavailable; recently viewed is a convenience only.
  }
}

export function RecordRecentTrip({
  trip,
}: {
  trip: Omit<RecentTrip, "viewedAt">;
}) {
  const { id } = trip;
  useEffect(() => {
    recordRecentTrip(trip);
    // Record once per package viewed, not on unrelated re-renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  return null;
}

export function RecentlyViewed() {
  const [trips, setTrips] = useState<readonly RecentTrip[]>([]);
  useEffect(() => {
    let mounted = true;
    void Promise.resolve().then(() => {
      if (mounted) setTrips(readRecentTrips());
    });
    return () => {
      mounted = false;
    };
  }, []);

  if (!trips.length) return null;

  return (
    <section
      aria-labelledby="recent-title"
      className="home-container pt-[7.5rem] pb-4 sm:pt-28 lg:pt-36"
    >
      <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="mb-3 text-sm font-medium text-muted">
            Pick up where you left off
          </p>
          <h2
            id="recent-title"
            className="font-display text-section font-semibold text-primary"
          >
            Continue planning
          </h2>
          <p className="mt-3 max-w-xl leading-relaxed text-muted">
            Packages you view on this device will appear here, so returning to a
            shortlist is one tap away.
          </p>
        </div>
        <Link href="/packages" className="home-text-link shrink-0">
          Browse all packages
          <Icon name="arrow" className="size-4" />
        </Link>
      </div>
      {trips.length === 0 ? (
        <div className="rounded-card border border-dashed border-border-strong/70 bg-surface/70 p-6 text-sm leading-relaxed text-muted sm:p-8">
          Nothing here yet.{" "}
          <Link
            href="/packages"
            className="font-medium text-primary underline underline-offset-4"
          >
            <T>{"Explore packages"}</T>
          </Link>{" "}
          and the ones you open will be kept here on this device.
        </div>
      ) : (
        <ul className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip) => (
            <li
              key={trip.id}
              className="min-w-0 rounded-card border border-border bg-surface p-4 shadow-card"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-lg leading-snug font-semibold text-primary">
                    <Link
                      href={trip.href}
                      className="underline-offset-4 hover:underline"
                    >
                      {trip.title}
                    </Link>
                  </h3>
                  <p className="mt-1 text-sm text-muted">
                    {trip.agency || "Agency not specified"}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {trip.destinations || "Destinations not specified"} ·{" "}
                    {trip.days} days / {trip.nights} nights
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border-strong text-primary"
                >
                  <Icon name="arrow" className="size-4" />
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
