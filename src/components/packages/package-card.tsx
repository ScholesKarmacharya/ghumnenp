import { T } from "@/components/discovery/locale";
import { MarketplaceLink } from "./marketplace-navigation";
import type { PublicPackage } from "@/features/packages/contracts";
import { detailHref } from "@/features/packages/paths";
import { formatNpr } from "@/features/pricing/group-quote";
import type { PackageSearch } from "@/features/search/query";
import { CompareAction } from "./comparison-controls";
import { SaveTripAction } from "./saved-trips";
import { Icon } from "@/components/home/icon";
import { PackagePhoto } from "./package-photo";
import { detailContent } from "./detail-presentation";

export function PackageCard({
  item,
  search,
  demo = false,
  placement = false,
}: {
  item: PublicPackage;
  search: PackageSearch;
  demo?: boolean;
  placement?: boolean;
}) {
  const photo = item.media[0];
  const content = detailContent(item);
  return (
    <article
      className={`home-journey flex min-w-0 flex-col overflow-hidden rounded-card border border-border bg-white shadow-card ${placement ? "md:col-span-2 md:grid md:grid-cols-2" : ""}`}
      data-package-card
    >
      <div className="relative">
        <PackagePhoto
          key={photo?.image.src ?? "no-photo"}
          photo={photo}
          placement={placement}
        />
        <SaveTripAction
          trip={{
            id: item.id,
            title: content.title,
            href: detailHref(item, search, demo),
          }}
          className="absolute top-3 right-3 z-10"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-[min(1.25rem,20px)] [overflow-wrap:anywhere] sm:p-6">
        <p className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-muted">
          {item.days} days · {item.nights} nights ·{" "}
          {item.style.trim() || "Travel style not specified"}
        </p>
        <h3 className="font-display text-2xl leading-tight text-primary break-words">
          <MarketplaceLink
            href={detailHref(item, search, demo)}
            kind="detail"
            className="underline-offset-4 hover:underline"
          >
            {content.title}
          </MarketplaceLink>
        </h3>
        <p className="mt-3 text-sm font-semibold text-primary">
          <span className="mr-1 font-normal text-muted">By</span>{" "}
          {content.agency}
        </p>
        <p className="mt-4 flex items-start gap-2 text-sm text-foreground">
          <Icon name="pin" className="mt-0.5 size-4 shrink-0 text-muted" />
          {content.destinations}
        </p>
        <p className="mt-2 text-sm text-muted">
          {content.origins !== "Not specified"
            ? `From ${content.origins}`
            : "Departure not specified"}
        </p>
        <p
          className={`mt-3 text-sm leading-relaxed text-muted ${item.description.trim() ? "line-clamp-3" : ""}`}
        >
          {content.description}
        </p>
        <ul aria-label="Package inclusions" className="mt-4 space-y-2 text-sm">
          {content.inclusions.length ? (
            content.inclusions.slice(0, 3).map((inclusion, index) => (
              <li
                key={`${index}-${inclusion}`}
                className="flex items-start gap-2"
              >
                <Icon
                  name="check"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                {inclusion}
              </li>
            ))
          ) : (
            <li className="text-muted">Inclusions not specified.</li>
          )}
        </ul>
        <div className="mt-auto space-y-3 pt-6">
          {item.quote.complete && item.quote.basis === "per_person" && (
            <p className="text-sm text-muted">
              Base {formatNpr(item.quote.baseMinor)} per person, before
              applicable mandatory charges. Group total below includes those
              charges.
            </p>
          )}
          <div className="border-t border-border pt-4">
            <p className="mb-1 text-sm font-medium text-muted">
              <T>{"Package group total"}</T>
            </p>
            <p className="font-display text-[1.75rem] leading-tight text-primary">
              {item.quote.complete
                ? formatNpr(item.quote.totalMinor)
                : "Request Quote"}
              <span className="mt-2 block font-sans text-sm leading-relaxed text-muted">
                {item.quote.complete
                  ? `Total for ${search.travelers} ${search.travelers === 1 ? "traveler" : "travelers"} · ${item.quote.basis === "per_person" ? "per-person rule" : "group rule"}`
                  : item.quote.reason}
              </span>
            </p>
          </div>
          {item.quote.complete && !item.quote.wholeTripBudgetKnown && (
            <p className="text-sm leading-relaxed text-muted">
              Necessary excluded costs are unpriced. This is not a whole-trip
              budget.
            </p>
          )}
          <p className="rounded-control border border-border bg-home-inset px-3 py-2 text-sm leading-relaxed text-muted">
            {item.availabilityLabel.trim() ||
              "Availability not specified. Agency confirmation is needed."}
          </p>
          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
            <MarketplaceLink
              href={detailHref(item, search, demo)}
              kind="detail"
              className="home-action bg-primary px-4 text-white"
            >
              View details <Icon name="arrow" />
            </MarketplaceLink>
            <CompareAction id={item.id} title={content.title} />
          </div>
        </div>
      </div>
    </article>
  );
}
