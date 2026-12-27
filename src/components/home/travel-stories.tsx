import Link from "next/link";
import { destinations } from "@/features/discovery/destinations";
import { EditorialPhoto } from "@/components/discovery/editorial-photo";

export function TravelStories() {
  const selected = ["mustang", "kathmandu", "rara", "langtang"].map((slug) =>
    destinations.find((d) => d.slug === slug)!,
  );
  return (
    <section
      id="travel-guides"
      aria-labelledby="stories-title"
      className="bg-black py-14 text-white sm:py-20"
    >
      <div className="home-container">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="mb-3 text-sm font-medium text-white/70">
              A little local context
            </p>
            <h2
              id="stories-title"
              className="font-display text-[clamp(1.9rem,4vw,3rem)] leading-[1.05] font-medium tracking-wide text-transparent uppercase [-webkit-text-stroke:1.5px_#fff]"
            >
              Know a place before you go.
            </h2>
            <p className="mt-3 max-w-xl leading-relaxed text-white/70">
              Destination guides for your next Nepal journey. Explore the
              landscape, choose a pace and make a plan of your own.
            </p>
          </div>
          <Link
            href="/destinations"
            className="home-action shrink-0 bg-scarlet text-white hover:bg-scarlet-dark"
          >
            All destination guides →
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {selected.map((d) => (
            <article
              key={d.slug}
              className="overflow-hidden rounded-none border border-white/20 bg-transparent"
            >
              <Link
                href={`/destinations/${d.slug}`}
                tabIndex={-1}
                aria-hidden="true"
              >
                <EditorialPhoto slug={d.query} />
              </Link>
              <div className="space-y-3 p-5">
                <p className="text-sm text-sand">{d.region}</p>
                <h3 className="font-display text-2xl leading-snug text-white">
                  <Link
                    href={`/destinations/${d.slug}`}
                    className="hover:underline"
                  >
                    A little closer to {d.name}
                  </Link>
                </h3>
                <p className="text-sm leading-relaxed text-white/70">
                  {d.summary}
                </p>
                <Link
                  href={`/destinations/${d.slug}`}
                  className="home-text-link text-sand"
                >
                  Read destination guide →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
