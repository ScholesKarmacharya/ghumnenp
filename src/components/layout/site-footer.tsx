import Link from "next/link";
import { BrandLink } from "./brand-link";
import photography from "../../../public/images/home/photography.json";

const columns = [
  {
    title: "Explore Nepal",
    links: [
      ["Pokhara Valley", "/packages?destination=pokhara"],
      ["Mustang", "/packages?destination=mustang"],
      ["Chitwan", "/packages?destination=chitwan"],
      ["Rara Lake", "/packages?destination=rara"],
      ["Bandipur Ridge", "/packages?destination=bandipur"],
    ],
  },
  {
    title: "Travelers",
    links: [
      ["Browse travel packages", "/packages"],
      ["Create a trip brief", "/#trip-finder"],
      ["Your account", "/account"],
    ],
  },
  {
    title: "Travel agencies",
    links: [
      ["Publishing approach", "/#agency-process"],
      ["Ghumne for agencies", "/#for-agencies"],
    ],
  },
  {
    title: "Company",
    links: [
      ["Home", "/"],
      ["How Ghumne works", "/#principles-title"],
      ["Travel story previews", "/#travel-guides"],
    ],
  },
  {
    title: "Support",
    links: [
      ["Help & FAQ", "/faq"],
      ["Sign in", "/login"],
      ["Recovery options", "/forgot-password"],
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t-[3px] border-terracotta bg-primary-hover py-12 text-white/75 sm:pt-14 sm:pb-10">
      <div className="home-container">
        <div className="flex flex-col justify-between gap-6 border-b border-white/15 pb-10 sm:flex-row sm:items-start">
          <div className="max-w-lg space-y-4">
            <span className="inline-flex rounded-control bg-white px-3 py-2 shadow-sm">
              <BrandLink logo />
            </span>
            <p className="text-sm leading-relaxed">
              Travel discovery, agency package exploration, and personal trip
              planning for Nepal.
            </p>
          </div>
          <p className="max-w-sm text-sm leading-relaxed sm:text-right">
            Editorial previews. No live bookings, quotes, or agency offers.
          </p>
        </div>
        <nav
          aria-label="Footer"
          className="grid min-w-0 grid-cols-2 gap-x-6 gap-y-10 py-10 sm:grid-cols-3 xl:grid-cols-5"
        >
          {columns.map((column) => (
            <div key={column.title} className="min-w-0">
              <h2 className="mb-4 font-sans text-sm font-semibold text-white">
                {column.title}
              </h2>
              <ul className="space-y-1">
                {column.links.map(([label, href]) => (
                  <li key={label}>
                    <Link
                      href={href}
                      prefetch={
                        ["/account", "/login", "/forgot-password"].includes(
                          href,
                        )
                          ? false
                          : undefined
                      }
                      className="inline-flex min-h-control max-w-full items-center rounded-sm py-2 text-sm leading-relaxed text-white/75 decoration-sand underline-offset-4 [overflow-wrap:anywhere] transition-colors hover:text-white hover:underline"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="flex flex-col justify-between gap-3 border-t border-white/15 pt-6 text-sm md:flex-row">
          <p>
            © {new Date().getFullYear()} Ghumne. Made for journeys across Nepal.
          </p>
          <p>A little time. A new place.</p>
        </div>
        <details
          id="photography-credits"
          className="mt-4 max-w-reading text-sm leading-relaxed"
        >
          <summary className="inline-flex min-h-control cursor-pointer items-center underline decoration-sand underline-offset-4 hover:text-white">
            Photography credits
          </summary>
          <p className="mt-2">
            The credit below covers the Langtang hero photograph. Other
            editorial reference images are awaiting rights review and
            replacement.
          </p>
          <ul className="mt-2 space-y-3">
            {photography.map((photo) => (
              <li key={photo.file}>
                <a
                  href={photo.source}
                  className="text-sand underline underline-offset-4 hover:text-white"
                >
                  {photo.title}
                </a>{" "}
                © {photo.author} / Wikimedia Commons ·{" "}
                <a
                  href={photo.licenseUrl}
                  className="text-sand underline underline-offset-4 hover:text-white"
                >
                  {photo.license}
                </a>
                . {photo.changes}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </footer>
  );
}
