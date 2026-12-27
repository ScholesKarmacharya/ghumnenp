import Link from "next/link";
import { categories, seasonNotes } from "@/features/discovery/destinations";
export function DiscoveryCollections() {
  return (
    <section
      aria-labelledby="collections-title"
      className="space-y-6 border-t border-border pt-10"
    >
      <div>
        <p className="text-sm font-medium text-muted">
          A journey for your kind of day
        </p>
        <h2
          id="collections-title"
          className="mt-2 font-display text-3xl text-primary"
        >
          Start with a feeling
        </h2>
        <p className="mt-3 max-w-reading text-sm leading-relaxed text-muted">
          Explore ideas, then choose your preferences. These collections do not
          certify family suitability, comfort standards or an available price.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map(([id, name, detail]) => (
          <Link
            key={id}
            href={`/destinations?category=${id}`}
            className="rounded-control border border-border bg-surface p-4 hover:border-primary"
          >
            <span className="block font-semibold text-primary">{name}</span>
            <span className="mt-1 block text-sm text-muted">{detail}</span>
          </Link>
        ))}
      </div>
      <h3 className="font-display text-2xl text-primary">
        Nepal, through the seasons
      </h3>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Object.entries(seasonNotes).map(([season, note]) => (
          <Link
            key={season}
            href={`/destinations?season=${season}`}
            className="border-l-2 border-sand py-2 pl-4"
          >
            <span className="font-semibold text-primary">
              {season === "Summer" ? "Summer & monsoon" : season} journeys
            </span>
            <span className="mt-2 block text-sm leading-relaxed text-muted">
              {note}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
