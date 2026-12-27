export type MapPoint = {
  name: string;
  kind: "destination" | "attraction" | "start" | "itinerary-stop";
  coordinates?: { latitude: number; longitude: number; source: string };
};
export function mapPointHref(point: MapPoint) {
  const c = point.coordinates;
  if (
    c &&
    Number.isFinite(c.latitude) &&
    Number.isFinite(c.longitude) &&
    Math.abs(c.latitude) <= 90 &&
    Math.abs(c.longitude) <= 180 &&
    /^https:\/\/(www\.)?(openstreetmap.org|ntb.gov.np)\//.test(c.source)
  )
    return `https://www.openstreetmap.org/?mlat=${c.latitude}&mlon=${c.longitude}#map=13/${c.latitude}/${c.longitude}`;
  return `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${point.name}, Nepal`)}`;
}
export function DestinationMap({
  place,
  points,
}: {
  place: string;
  points: readonly MapPoint[];
}) {
  return (
    <section
      aria-label={`Map planning for ${place}`}
      className="space-y-3 rounded-card border border-border bg-home-inset p-5"
    >
      <h2 className="font-display text-2xl text-primary">Find your bearings</h2>
      <p className="text-sm leading-relaxed text-muted">
        Open a place search on OpenStreetMap. A verified interactive route map
        is not yet available here; no journey times, trail directions or
        nearby-distance claims are implied.
      </p>
      <a
        href={mapPointHref({ name: place, kind: "destination" })}
        target="_blank"
        rel="noopener noreferrer"
        className="home-text-link"
      >
        Open {place} map search{" "}
        <span className="sr-only">(external site, new tab)</span>
      </a>
      <details>
        <summary className="min-h-control cursor-pointer py-2 text-sm font-semibold text-primary">
          Find the places in this guide
        </summary>
        <ul className="space-y-1">
          {points.map((p) => (
            <li key={`${p.kind}-${p.name}`}>
              <a
                href={mapPointHref(p)}
                target="_blank"
                rel="noopener noreferrer"
                className="home-text-link"
              >
                {p.name}
                <span className="sr-only"> (external map search)</span>
              </a>
            </li>
          ))}
        </ul>
      </details>
      <p className="text-sm text-muted">
        Map data ©{" "}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          OpenStreetMap contributors, ODbL
        </a>
        . The site loads no map tiles or geographic tracking automatically.
      </p>
    </section>
  );
}
