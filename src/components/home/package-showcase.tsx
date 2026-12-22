"use client";

import Image from "next/image";
import { useState } from "react";
import type { JourneyPreview } from "@/features/home/content";
import {
  filterJourneyPreviews,
  journeyPlannerHref,
  type PlannerPreferences,
} from "@/features/home/planning";
import { EmptyState } from "@/components/ui/feedback";
import { Icon } from "./icon";

const regions = [
  ["all", "All Regions"],
  ["annapurna", "Annapurna"],
  ["mustang", "Mustang"],
  ["everest", "Everest & Khumbu"],
  ["terai", "Chitwan"],
  ["west", "Western Nepal"],
  ["heritage", "Heritage"],
] as const;

export function PackageShowcase({
  items,
  search,
}: {
  items: readonly JourneyPreview[];
  search: PlannerPreferences;
}) {
  const [region, setRegion] = useState("all");
  const [duration, setDuration] = useState("all");
  const [cultural, setCultural] = useState(false);
  const visible = filterJourneyPreviews(items, region, duration, cultural);
  function resetFilters() {
    setRegion("all");
    setDuration("all");
    setCultural(false);
  }
  return (
    <section
      id="featured-packages"
      aria-labelledby="packages-title"
      className="border-y border-border bg-background py-14 sm:py-20"
    >
      <div className="home-container">
        <div className="mb-6 text-center">
          <p className="mb-3 text-sm font-medium text-muted">
            Ideas for your next journey
          </p>
          <h2
            id="packages-title"
            className="font-display text-[clamp(1.9rem,4vw,2.75rem)] leading-tight font-medium tracking-wide text-scarlet uppercase"
          >
            Journeys worth taking.
          </h2>
          <p className="mx-auto mt-3 max-w-xl leading-relaxed text-muted">
            Mountain trails, river mornings, and living heritage. Choose an idea
            to help shape your own trip brief.
          </p>
          <p className="mt-3 flex items-center justify-center gap-2 text-sm text-muted">
            <Icon name="compass" className="size-4" />
            Itinerary previews
          </p>
        </div>
        <p className="mb-6 rounded-control border border-border border-l-4 border-l-terracotta bg-home-inset px-4 py-3 text-sm leading-relaxed text-muted">
          These are itinerary ideas, not agency offers. Live packages, prices,
          and confirmed availability are not available yet.
        </p>
        <div
          className="mb-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1"
          aria-label="Filter itinerary previews"
        >
          {regions.map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={region === value}
              onClick={() => setRegion(value)}
              className={`inline-flex min-h-control items-center gap-2 px-3 py-2 text-sm font-medium transition-colors ${region === value ? "font-semibold text-scarlet" : "text-muted hover:text-primary"}`}
            >
              {region === value && (
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-scarlet"
                />
              )}
              {label}
            </button>
          ))}
          <span
            aria-hidden="true"
            className="mx-1 hidden h-5 w-px bg-border md:block"
          />
          {[
            ["short", "1–7 Days"],
            ["long", "8–14 Days"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={duration === value}
              onClick={() => setDuration(duration === value ? "all" : value!)}
              className={`inline-flex min-h-control items-center gap-2 px-3 py-2 text-sm font-medium transition-colors ${duration === value ? "font-semibold text-scarlet" : "text-muted hover:text-primary"}`}
            >
              {duration === value && (
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-scarlet"
                />
              )}
              {label}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={cultural}
            onClick={() => setCultural(!cultural)}
            className={`inline-flex min-h-control items-center gap-2 px-3 py-2 text-sm font-medium transition-colors ${cultural ? "font-semibold text-scarlet" : "text-muted hover:text-primary"}`}
          >
            {cultural && (
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-scarlet"
              />
            )}
            Cultural & Wildlife
          </button>
        </div>
        <p role="status" className="sr-only">
          {visible.length} itinerary previews shown.
        </p>
        {visible.length === 0 ? (
          <EmptyState
            headingAs="h3"
            title="No preview matches these filters"
            description="Try another region or duration. These filters browse editorial ideas, not live agency inventory."
            action={
              <button
                type="button"
                onClick={resetFilters}
                className="home-action bg-primary text-white"
              >
                Clear filters
              </button>
            }
          />
        ) : (
          <div className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:thin]">
            {visible.map((item) => (
              <article
                key={item.id}
                className="home-journey flex w-[82vw] max-w-[420px] shrink-0 snap-start flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card sm:w-[380px] lg:w-[400px]"
                data-journey-preview
              >
                <div className="relative h-56 overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
                    placeholder="blur"
                    className="home-card-image object-cover"
                  />
                  <p className="absolute top-3 left-3 rounded-pill bg-white/95 px-3 py-1 text-xs font-semibold text-primary shadow-sm">
                    {item.place}
                  </p>
                  <p className="absolute top-3 right-3 rounded-sm bg-scarlet px-2 py-1 text-[11px] font-bold tracking-wide text-white uppercase shadow-sm">
                    Preview
                  </p>
                  <p className="absolute right-3 bottom-3 rounded-pill bg-primary/95 px-2.5 py-1 text-xs font-medium text-white shadow-sm">
                    Example · {item.days} {item.days === 1 ? "day" : "days"}
                  </p>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="mb-2 flex items-center gap-1.5 text-sm text-muted">
                    <Icon name="compass" className="size-4" />
                    Itinerary idea
                  </p>
                  <h3 className="font-display text-xl leading-[1.35] font-semibold">
                    {item.title}
                  </h3>
                  <p className="mt-3 flex items-center gap-2 text-sm text-primary">
                    <Icon name="mountain" className="size-4" />
                    {item.style}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {item.description}
                  </p>
                  <ul
                    className="mt-4 mb-5 flex flex-wrap gap-1.5"
                    aria-label="Travel interests"
                  >
                    {item.interests.map((interest) => (
                      <li
                        key={interest}
                        className="rounded-pill border border-border bg-home-inset px-2.5 py-1 text-sm text-muted"
                      >
                        {interest}
                      </li>
                    ))}
                  </ul>
                  {item.planningNote && (
                    <p className="mb-4 text-sm leading-relaxed text-muted">
                      {item.planningNote}
                    </p>
                  )}
                  <div className="mt-auto flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
                    <a
                      href={journeyPlannerHref(
                        item.planningDestination,
                        search,
                      )}
                      data-planning-destination={item.planningDestination}
                      className="home-action bg-primary px-4 py-2 text-sm text-white hover:bg-primary-hover"
                    >
                      Plan a similar trip
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
        <p className="mt-6 text-center font-display text-sm text-muted italic">
          A little inspiration today. Eligible agency offers and transparent
          group quotes will follow when the marketplace is ready.
        </p>
      </div>
    </section>
  );
}
