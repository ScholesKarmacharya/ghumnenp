import { T } from "@/components/discovery/locale";
import type { Metadata } from "next";
import Link from "next/link";
import {
  destinations,
  categories,
  discoveryDestination,
} from "@/features/discovery/destinations";
import { DestinationCard } from "@/components/discovery/destination-card";
import { DiscoveryCollections } from "@/components/discovery/collections";
import { interests } from "@/features/search/query";
import { seasons, type SearchInput } from "@/features/home/planning";

export const metadata: Metadata = {
  title: "Explore destinations in Nepal",
  description:
    "Explore twelve Nepal destinations, from Himalayan valleys to living heritage. Find travel ideas and shape your own trip brief.",
  alternates: { canonical: "/destinations" },
};
export default async function DestinationsPage({
  searchParams,
}: {
  searchParams: Promise<SearchInput>;
}) {
  const input = await searchParams;
  const text = (key: string) =>
    typeof input[key] === "string" ? input[key].trim().slice(0, 100) : "";
  const term = text("q");
  const region = text("region");
  const interest = text("interest");
  const season = text("season");
  const category = categories.find((c) => c[0] === text("category"));
  const canonicalTerm = discoveryDestination(term).toLowerCase();
  const selectedInterest =
    interest ||
    (category?.[3] === "interests"
      ? category[4]
      : category?.[0] === "trekking"
        ? "trekking"
        : category?.[0] === "wildlife"
          ? "wildlife"
          : "");
  const visible = destinations.filter(
    (d) =>
      (!term ||
        d.query === canonicalTerm ||
        `${d.name} ${d.nepali} ${d.attractions.join(" ")}`
          .toLowerCase()
          .includes(term.toLowerCase())) &&
      (!region || d.region === region) &&
      (!selectedInterest || d.interests.includes(selectedInterest)) &&
      (!season || d.seasons.includes(season)),
  );
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="home-container space-y-10 py-8 sm:py-12"
    >
      <header className="max-w-3xl space-y-4">
        <p className="text-sm font-medium text-muted">
          <T>{"From the plains to the Himalayas"}</T>
        </p>
        <h1 className="font-display text-[clamp(2.25rem,5vw,4rem)] leading-tight text-primary">
          <T>{"Find your corner of Nepal."}</T>
        </h1>
        <p className="leading-relaxed text-muted">
          Twelve places, countless ways to travel. Get to know a destination
          before shaping your journey.
        </p>
      </header>
      <form
        action="/destinations"
        method="get"
        aria-label="Explore destination filters"
        className="grid items-end gap-4 rounded-card border border-border bg-surface p-4 shadow-card sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto] sm:p-6"
      >
        <label className="text-sm font-semibold">
          <T>{"Destination or attraction"}</T>
          <input
            name="q"
            type="search"
            maxLength={100}
            defaultValue={term}
            placeholder="Try Pokhara or Janaki Mandir"
            className="home-planning-input"
          />
        </label>
        <label className="text-sm font-semibold">
          <T>{"Region"}</T>
          <select
            name="region"
            defaultValue={region}
            className="home-planning-input"
          >
            <option value="">
              <T>{"All regions"}</T>
            </option>
            {[...new Set(destinations.map((d) => d.region))].map((r) => (
              <option key={r} value={r}>
                <T>{r}</T>
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          <T>{"Travel interest"}</T>
          <select
            name="interest"
            defaultValue={selectedInterest}
            className="home-planning-input"
          >
            <option value="">
              <T>{"All interests"}</T>
            </option>
            {interests.map((i) => (
              <option key={i} value={i}>
                <T>{i[0]!.toUpperCase() + i.slice(1)}</T>
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          <T>{"Season preference"}</T>
          <select
            name="season"
            defaultValue={season}
            className="home-planning-input"
          >
            <option value="">
              <T>{"All seasons"}</T>
            </option>
            {seasons.map((s) => (
              <option key={s} value={s}>
                <T>{s}</T>
              </option>
            ))}
          </select>
        </label>
        <button className="home-action bg-primary text-white" type="submit">
          <T>{"Explore"}</T>
        </button>
      </form>
      {category && (
        <aside className="border-l-4 border-terracotta bg-home-inset p-4">
          <h2 className="font-semibold text-primary">{category[1]}</h2>
          <p className="mt-2 text-sm text-muted">
            {category[2]}. This is an editorial starting point; confirm
            suitability, inclusions and costs with an agency once live offers
            are available.
          </p>
          <Link
            href={
              category[3]
                ? `/packages?${category[3]}=${category[4]}`
                : "/#trip-finder"
            }
            className="home-text-link"
          >
            {category[3]
              ? "Use these discovery preferences"
              : "Describe your preferences in a trip brief"}
          </Link>
        </aside>
      )}
      <section aria-labelledby="destination-results">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2
            id="destination-results"
            className="font-display text-2xl text-primary"
          >
            {visible.length} destination{" "}
            {visible.length === 1 ? "guide" : "guides"}
          </h2>
          <Link href="/destinations" className="home-text-link">
            <T>{"Clear discovery filters"}</T>
          </Link>
        </div>
        {visible.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((d) => (
              <DestinationCard key={d.slug} destination={d} />
            ))}
          </div>
        ) : (
          <div className="rounded-card border border-border bg-surface p-8">
            <h3 className="font-display text-2xl text-primary">
              <T>{"A different direction?"}</T>
            </h3>
            <p className="mt-3 text-muted">
              No editorial destination matches these preferences. Try fewer
              filters.
            </p>
            <Link className="home-text-link mt-3" href="/destinations">
              <T>{"Explore all destinations"}</T>
            </Link>
          </div>
        )}
      </section>
      <DiscoveryCollections />
    </main>
  );
}
