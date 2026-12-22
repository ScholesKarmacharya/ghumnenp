"use client";
import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { destinations } from "@/features/discovery/destinations";
import {
  favoriteDestinations,
  devicePlans,
  DESTINATIONS_KEY,
  PLANS_KEY,
  storableBrief,
} from "@/features/discovery/local-planning";
import { T } from "./locale";
import { useHydrated } from "@/components/ui/use-hydrated";
function read(key: string) {
  try {
    return localStorage.getItem(key) ?? "[]";
  } catch {
    return "[]";
  }
}
const server = () => "[]";
function subscribe(fn: () => void) {
  function changed(e: StorageEvent) {
    if (e.key === DESTINATIONS_KEY || e.key === PLANS_KEY) fn();
  }
  window.addEventListener("storage", changed);
  window.addEventListener("ghumne:planning-space", fn);
  return () => {
    window.removeEventListener("storage", changed);
    window.removeEventListener("ghumne:planning-space", fn);
  };
}
function save(key: string, data: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    window.dispatchEvent(new Event("ghumne:planning-space"));
    return true;
  } catch {
    return false;
  }
}
function usePlanningSpace() {
  const rawFavorites = useSyncExternalStore(
    subscribe,
    () => read(DESTINATIONS_KEY),
    server,
  );
  const rawPlans = useSyncExternalStore(
    subscribe,
    () => read(PLANS_KEY),
    server,
  );
  const favorites = useMemo(
    () => favoriteDestinations(rawFavorites),
    [rawFavorites],
  );
  const plans = useMemo(() => devicePlans(rawPlans), [rawPlans]);
  return { favorites, plans };
}
export function FavoriteDestination({ slug }: { slug: string }) {
  const ready = useHydrated();
  const { favorites } = usePlanningSpace();
  const [status, setStatus] = useState("");
  const selected = favorites.includes(slug);
  if (!destinations.some((d) => d.slug === slug)) return null;
  return (
    <div>
      <button
        type="button"
        disabled={!ready}
        aria-pressed={selected}
        className="home-text-link"
        onClick={() => {
          const ok = save(
            DESTINATIONS_KEY,
            selected
              ? favorites.filter((d) => d !== slug)
              : [...favorites, slug],
          );
          setStatus(
            ok
              ? selected
                ? "Removed from favorite destinations on this device."
                : "Destination saved on this device."
              : "Device storage is unavailable. Nothing was saved.",
          );
        }}
      >
        <T>
          {selected
            ? "Remove favorite destination"
            : "Save destination on this device"}
        </T>
      </button>
      <p role="status" className="text-sm text-muted">
        {status}
      </p>
    </div>
  );
}
export function SavePlan({ brief }: { brief: string }) {
  const { plans } = usePlanningSpace();
  const [status, setStatus] = useState("");
  return (
    <div className="mt-4 border-t border-border pt-4">
      <p className="text-sm text-muted">
        Optional: keep standard preferences on this device. Custom departure
        notes are excluded. Anyone using this browser can view saved plans.
      </p>
      <button
        type="button"
        className="home-text-link"
        onClick={() => {
          const safe = storableBrief(brief);
          if (plans.some((p) => p.brief === safe)) {
            setStatus("These preferences are already saved on this device.");
            return;
          }
          const ok = save(
            PLANS_KEY,
            [
              {
                id: crypto.randomUUID(),
                title: (
                  brief
                    .split("\n")
                    .find((l) => l.startsWith("Destination idea:"))
                    ?.slice(18)
                    .trim() || "Nepal journey"
                ).slice(0, 100),
                brief: safe,
                createdAt: Date.now(),
              },
              ...plans,
            ].slice(0, 10),
          );
          setStatus(
            ok
              ? "Standard preferences saved on this device, without account synchronization."
              : "Device storage is unavailable. Download your brief instead.",
          );
        }}
      >
        Save brief preferences on this device
      </button>
      <p role="status" className="text-sm text-muted">
        {status}
      </p>
    </div>
  );
}
export function PlanningSpace() {
  const { favorites, plans } = usePlanningSpace();
  const [status, setStatus] = useState("");
  return (
    <section
      aria-labelledby="planning-space-title"
      className="mt-8 space-y-6 border-t border-border pt-6"
    >
      <div>
        <p className="text-sm font-medium text-muted">
          <T>On this device</T>
        </p>
        <h2
          id="planning-space-title"
          className="mt-2 font-display text-2xl text-primary"
        >
          <T>Your planning space</T>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          These preferences belong to this browser, not an authenticated
          account. Clearing browser data removes them. No booking or inquiry
          history is available.
        </p>
      </div>
      <section aria-labelledby="favorite-destinations-title">
        <h3
          id="favorite-destinations-title"
          className="font-semibold text-primary"
        >
          <T>Favorite destinations</T>
        </h3>
        {favorites.length ? (
          <ul className="mt-3 space-y-2">
            {favorites.map((slug) => (
              <li
                key={slug}
                className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-border bg-home-inset p-3"
              >
                <Link href={`/destinations/${slug}`} className="home-text-link">
                  <T>{destinations.find((d) => d.slug === slug)!.name}</T>
                </Link>
                <button
                  type="button"
                  aria-label={`Remove ${destinations.find((d) => d.slug === slug)!.name} from favorite destinations`}
                  className="home-text-link px-2"
                  onClick={() => {
                    if (
                      !save(
                        DESTINATIONS_KEY,
                        favorites.filter((d) => d !== slug),
                      )
                    )
                      setStatus("Device storage is unavailable.");
                  }}
                >
                  <T>Remove</T>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted">
            No favorite destinations saved.{" "}
            <Link href="/destinations" className="underline">
              <T>Browse destinations</T>
            </Link>
          </p>
        )}
      </section>
      <section aria-labelledby="device-plans-title">
        <h3 id="device-plans-title" className="font-semibold text-primary">
          <T>Personal trip plans</T>
        </h3>
        {plans.length ? (
          <ul className="mt-3 space-y-3">
            {plans.map((plan) => (
              <li
                key={plan.id}
                className="rounded-control border border-border bg-surface p-4"
              >
                <details>
                  <summary className="min-h-control cursor-pointer py-2 font-semibold text-primary">
                    {plan.title}
                  </summary>
                  <pre className="mt-3 font-sans text-sm leading-relaxed whitespace-pre-wrap break-words">
                    {plan.brief}
                  </pre>
                  <a
                    href={`data:text/plain;charset=utf-8,${encodeURIComponent(plan.brief)}`}
                    download="ghumne-saved-preferences.txt"
                    className="home-text-link"
                  >
                    Download saved preferences
                  </a>
                </details>
                <button
                  type="button"
                  className="home-text-link"
                  aria-label={`Remove plan ${plan.title}`}
                  onClick={() => {
                    if (
                      !save(
                        PLANS_KEY,
                        plans.filter((p) => p.id !== plan.id),
                      )
                    )
                      setStatus("Device storage is unavailable.");
                  }}
                >
                  Remove this device-local plan
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted">
            Create a{" "}
            <Link href="/#trip-finder" className="underline">
              personal trip brief
            </Link>{" "}
            and choose whether to save its standard preferences.
          </p>
        )}
      </section>
      <p role="status" className="text-sm text-muted">
        {status}
      </p>
    </section>
  );
}
