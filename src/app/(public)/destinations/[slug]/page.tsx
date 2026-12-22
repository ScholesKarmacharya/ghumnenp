import { DestinationMap } from "@/components/discovery/destination-map";
import { T } from "@/components/discovery/locale";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { destinations } from "@/features/discovery/destinations";
import {
  EditorialPhoto,
  PhotoCredit,
} from "@/components/discovery/editorial-photo";
import { DestinationCard } from "@/components/discovery/destination-card";
import { FavoriteDestination } from "@/components/discovery/planning-space";
import { ShareTools } from "@/components/discovery/share-tools";

export function generateStaticParams() {
  return destinations.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const d = destinations.find((d) => d.slug === slug);
  return d
    ? {
        title: `${d.name} travel ideas`,
        description: d.summary,
        alternates: { canonical: `/destinations/${d.slug}` },
        openGraph: {
          images: [
            {
              url: `/images/discovery/${d.query}.webp`,
              alt: `${d.name}, Nepal`,
            },
          ],
        },
      }
    : { title: "Destination not found" };
}
export default async function DestinationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const d = destinations.find((d) => d.slug === slug);
  if (!d) notFound();
  const brief = `/?q=${d.query}#trip-finder`;
  const related = destinations
    .filter(
      (r) =>
        r.slug !== d.slug &&
        (r.region === d.region ||
          r.interests.some((i) => d.interests.includes(i))),
    )
    .slice(0, 3);
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="home-container space-y-8 py-6 sm:space-y-12 sm:py-10"
    >
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap gap-2 text-sm text-muted"
      >
        <Link className="underline" href="/">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link className="underline" href="/destinations">
          Destinations
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{d.name}</span>
      </nav>
      <header className="grid items-end gap-5 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-3">
          <p className="text-sm font-semibold text-muted">{d.region} · Nepal</p>
          <h1 className="font-display text-[clamp(2.5rem,5vw,4.5rem)] leading-tight text-primary">
            {d.name}
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-muted">
            {d.summary}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href={`/packages?destination=${d.query}`}
            className="home-action bg-primary text-white"
          >
            <T>{"Explore packages"}</T>
          </Link>
          <Link
            href={brief}
            className="home-action border border-border-strong text-primary"
          >
            <T>{"Create a trip brief"}</T>
          </Link>
        </div>
      </header>
      <figure className="space-y-3">
        <EditorialPhoto
          slug={d.query}
          priority
          className="aspect-[4/3] rounded-card sm:aspect-[16/7]"
          sizes="(min-width: 1440px) 1264px, 100vw"
        />
        <figcaption>
          <PhotoCredit slug={d.query} />
        </figcaption>
      </figure>
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <FavoriteDestination slug={d.slug} />
        <ShareTools path={`/destinations/${d.slug}`} />
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-12">
        <div className="min-w-0 space-y-10">
          <section aria-labelledby="attractions-title">
            <h2
              id="attractions-title"
              className="font-display text-3xl text-primary"
            >
              Make room for these places
            </h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {d.attractions.map((a, i) => (
                <li
                  key={a}
                  className="flex items-start gap-3 border-b border-border py-3"
                >
                  <span
                    aria-hidden="true"
                    className="font-display text-xl text-muted"
                  >
                    0{i + 1}
                  </span>
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="outline-title">
            <h2
              id="outline-title"
              className="font-display text-3xl text-primary"
            >
              A starting point for your itinerary
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              An editorial outline to adapt, not a confirmed itinerary or an
              altitude-safety plan.
            </p>
            <ol className="mt-5 space-y-4">
              {d.outline.map((o, i) => (
                <li key={o} className="flex gap-4">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm text-white">
                    {i + 1}
                  </span>
                  <p className="pt-1 leading-relaxed">{o}</p>
                </li>
              ))}
            </ol>
          </section>
          <section aria-labelledby="tips-title">
            <h2 id="tips-title" className="font-display text-3xl text-primary">
              Before you travel
            </h2>
            <ul className="mt-4 list-disc space-y-3 pl-5 leading-relaxed text-muted">
              <li>
                Check current access, local conditions and any applicable
                permits with the relevant authorities before committing.
              </li>
              <li>
                Choose a pace suited to your group. Mountain routes need a
                route-specific altitude and contingency plan.
              </li>
              <li>
                Respect local customs, ask before photographing people and carry
                your litter out.
              </li>
            </ul>
          </section>
          <DestinationMap
            place={d.name}
            points={d.attractions.map((name) => ({
              name,
              kind: "attraction" as const,
            }))}
          />
        </div>
        <aside className="min-w-0">
          <div className="space-y-6 rounded-card border border-border bg-surface p-5 shadow-card sm:p-7 lg:sticky lg:top-28">
            <h2 className="font-display text-2xl text-primary">
              Shape your visit
            </h2>
            <dl className="space-y-5 text-sm leading-relaxed">
              <div>
                <dt className="font-semibold text-primary">Season ideas</dt>
                <dd className="mt-1 text-muted">
                  {d.seasons.join(" · ")}. Seasonal guidance is general;
                  conditions vary.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-primary">Suggested time</dt>
                <dd className="mt-1 text-muted">
                  {d.duration} This is a planning suggestion.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-primary">Getting there</dt>
                <dd className="mt-1 text-muted">{d.transport}</dd>
              </div>
              <div>
                <dt className="font-semibold text-primary">Budget</dt>
                <dd className="mt-1 text-muted">
                  A reliable current cost estimate is not available. Set your
                  own total group budget in a trip brief; confirm transport,
                  accommodation and fees separately.
                </dd>
              </div>
            </dl>
            <Link
              href={brief}
              className="home-action w-full bg-primary text-white"
            >
              Plan my visit
            </Link>
            <p className="text-sm text-muted">
              Package inventory is not live. A brief does not create a booking
              or an agency match.
            </p>
          </div>
        </aside>
      </div>
      <section aria-labelledby="destination-faq">
        <h2 id="destination-faq" className="font-display text-3xl text-primary">
          A few useful answers
        </h2>
        {[
          [
            `Can I book a ${d.name} package here?`,
            "Not yet. Explore the destination and prepare a brief now; live agency offers remain unavailable.",
          ],
          [
            "Are these travel dates or costs confirmed?",
            "No. The guide provides general ideas. Check current conditions, route suitability and a complete quotation before arranging travel.",
          ],
          [
            "Where does the destination information come from?",
            "Place information is informed by Nepal Tourism Board. Suggested durations and outlines are Ghumne editorial planning ideas, not operator itineraries.",
          ],
        ].map(([q, a]) => (
          <details key={q} className="border-b border-border py-4">
            <summary className="min-h-control cursor-pointer py-2 font-semibold text-primary">
              {q}
            </summary>
            <p className="max-w-reading py-3 leading-relaxed text-muted">{a}</p>
          </details>
        ))}
        <p className="mt-5 text-sm text-muted">
          Source:{" "}
          <a
            href={d.source}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            Nepal Tourism Board — {d.name}
          </a>
          . Editorial review: 19 December 2026. Transport schedules, permits and
          current prices have not been verified.
        </p>
      </section>
      <section aria-labelledby="related-destinations">
        <h2
          id="related-destinations"
          className="mb-6 font-display text-3xl text-primary"
        >
          Another place to keep in mind
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((r) => (
            <DestinationCard key={r.slug} destination={r} />
          ))}
        </div>
      </section>
    </main>
  );
}
