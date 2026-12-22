"use client";

import { T, useLocale } from "@/components/discovery/locale";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { Icon } from "@/components/home/icon";
import { cn } from "@/lib/utils/cn";

export type SavedTrip = { id: string; title: string; href: string };

const STORAGE_KEY = "ghumne-saved-trips";
const CHANGE_EVENT = "ghumne-saved-trips-changed";

export function parseSavedTrips(raw: string | null): readonly SavedTrip[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const seen = new Set<string>();
    const trips: SavedTrip[] = [];
    for (const entry of data) {
      if (!entry || typeof entry !== "object") continue;
      const { id, title, href } = entry as Record<string, unknown>;
      if (
        typeof id !== "string" ||
        !id ||
        typeof title !== "string" ||
        !title ||
        typeof href !== "string" ||
        !href.startsWith("/") ||
        seen.has(id)
      )
        continue;
      seen.add(id);
      trips.push({ id, title, href });
    }
    return trips;
  } catch {
    return [];
  }
}

function readSavedTrips(): readonly SavedTrip[] {
  try {
    return parseSavedTrips(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
}

function writeSavedTrips(trips: readonly SavedTrip[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
  } catch {
    // Storage can be unavailable (private mode, quota). The in-memory
    // state still updates for this page view via the change event.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useSavedTrips() {
  const [trips, setTrips] = useState<readonly SavedTrip[]>([]);
  useEffect(() => {
    const sync = () => setTrips(readSavedTrips());
    sync();
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const toggle = useCallback((trip: SavedTrip) => {
    setTrips((previous) => {
      const exists = previous.some((saved) => saved.id === trip.id);
      const next = exists
        ? previous.filter((saved) => saved.id !== trip.id)
        : [trip, ...previous];
      writeSavedTrips(next);
      return next;
    });
  }, []);
  return { trips, toggle };
}

export function SaveTripAction({
  trip,
  variant = "icon",
  className,
}: {
  trip: SavedTrip;
  variant?: "icon" | "labeled";
  className?: string;
}) {
  const { t } = useLocale();
  const { trips, toggle } = useSavedTrips();
  const saved = trips.some((savedTrip) => savedTrip.id === trip.id);
  const label = saved
    ? `${t("Remove")} ${trip.title} ${t("from saved trips")}`
    : `${t("Save")} ${trip.title}`;
  if (variant === "labeled") {
    return (
      <button
        type="button"
        aria-pressed={saved}
        aria-label={label}
        onClick={() => toggle(trip)}
        className={cn("home-text-link", className)}
      >
        <Icon
          name="heart"
          className={saved ? "size-5 text-accent" : "size-5"}
          fill={saved ? "currentColor" : "none"}
        />
        <T>{saved ? "Remove" : "Save"}</T>
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={label}
      onClick={() => toggle(trip)}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-full bg-white/95 shadow-sm ring-1 ring-black/10 transition-colors hover:bg-surface",
        className,
      )}
    >
      <Icon
        name="heart"
        className={saved ? "size-5 text-accent" : "size-5 text-primary"}
        fill={saved ? "currentColor" : "none"}
      />
    </button>
  );
}

export function SavedTripsPanel({
  compact = false,
  hideHeading = false,
}: {
  compact?: boolean;
  hideHeading?: boolean;
}) {
  const { trips } = useSavedTrips();
  if (compact && trips.length === 0) return null;
  return (
    <section
      aria-label="Saved trips"
      className={
        compact
          ? "space-y-3 border-t border-border pt-4"
          : "space-y-4 border-t border-border pt-6"
      }
    >
      {!hideHeading && (
        <h2 className="text-sm font-semibold text-primary">
          <T>{"Saved trips"}</T>
          {trips.length > 0 && (
            <span className="font-normal text-muted"> · {trips.length}</span>
          )}
        </h2>
      )}
      {trips.length === 0 ? (
        <p className="text-sm leading-relaxed text-muted">
          No saved trips yet. Tap the heart on any package and it will be kept
          here on this device.
        </p>
      ) : (
        <ul className="grid min-w-0 gap-2 sm:grid-cols-2">
          {trips.map((trip) => (
            <li
              key={trip.id}
              className="flex min-w-0 items-center justify-between gap-2 rounded-control border border-border bg-home-inset py-1 pr-1 pl-3"
            >
              <Link
                href={trip.href}
                className="min-w-0 py-2 text-sm font-medium text-primary underline-offset-4 [overflow-wrap:anywhere] hover:underline"
              >
                {trip.title}
              </Link>
              <SaveTripAction trip={trip} className="shrink-0" />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
