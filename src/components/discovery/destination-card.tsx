import { T } from "@/components/discovery/locale";
import Link from "next/link";
import type { Destination } from "@/features/discovery/destinations";
import { EditorialPhoto } from "./editorial-photo";
import { Icon } from "@/components/home/icon";
export function DestinationCard({
  destination: d,
}: {
  destination: Destination;
}) {
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card">
      <Link
        href={`/destinations/${d.slug}`}
        aria-label={`Explore ${d.name}`}
        className="block"
      >
        <EditorialPhoto slug={d.query} />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <p className="text-sm text-muted">{d.region} · Nepal</p>
        <h2 className="font-display text-2xl text-primary">
          <Link href={`/destinations/${d.slug}`} className="hover:underline">
            <T>{d.name}</T>
          </Link>
        </h2>
        <p className="text-sm leading-relaxed text-muted">{d.summary}</p>
        <ul
          className="flex flex-wrap gap-2 text-sm text-primary"
          aria-label="Travel interests"
        >
          {d.interests.map((i) => (
            <li
              key={i}
              className="rounded-pill bg-home-inset px-2.5 py-1 capitalize"
            >
              <T>{i[0]!.toUpperCase() + i.slice(1)}</T>
            </li>
          ))}
        </ul>
        <Link
          href={`/destinations/${d.slug}`}
          className="home-text-link mt-auto"
        >
          <T>{"Explore destination"}</T>
          <Icon name="arrow" />
        </Link>
      </div>
    </article>
  );
}
