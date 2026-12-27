"use client";

import Image from "next/image";
import { useState } from "react";
import { useHydrated } from "@/components/ui/use-hydrated";
import type { PublicPackage } from "@/features/packages/contracts";
import { PackagePhoto } from "./package-photo";

type Photo = PublicPackage["media"][number];

function PhotoChoice({
  photo,
  index,
  total,
  selected,
  onSelect,
}: {
  photo: Photo;
  index: number;
  total: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const [failed, setFailed] = useState(false);
  const ready = useHydrated();
  return (
    <button
      type="button"
      disabled={!ready}
      onClick={onSelect}
      aria-label={`Show photo ${index + 1} of ${total}: ${photo.alt}`}
      aria-pressed={selected}
      className={`relative size-14 shrink-0 overflow-hidden rounded-control border-2 bg-home-inset sm:size-16 ${selected ? "border-primary" : "border-transparent hover:border-border-strong"}`}
    >
      {failed ? (
        <span aria-hidden="true" className="font-semibold text-primary">
          {index + 1}
        </span>
      ) : (
        <Image
          src={photo.image}
          alt=""
          fill
          sizes="4rem"
          className="object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </button>
  );
}

// Presentation-only photo selection. No autoplay, remote calls or new media.
export function DetailGallery({ media }: { media: PublicPackage["media"] }) {
  const [selection, setSelection] = useState(0);
  const active = Math.min(selection, Math.max(0, media.length - 1));
  const photo = media[active];
  return (
    <section aria-label="Package photographs" className="min-w-0 space-y-3">
      <figure className="min-w-0">
        <PackagePhoto
          key={photo ? `${active}-${photo.image.src}` : "missing"}
          photo={photo}
          variant="detail"
          wide
          loading="eager"
          sizes="(max-width: 1359px) calc(100vw - 40px), 1264px"
        />
        {photo && (
          <figcaption className="mt-3 flex min-w-0 flex-col gap-2 text-sm text-muted sm:flex-row sm:items-start sm:gap-5">
            <span role="status" className="shrink-0 font-medium text-primary">
              Photo {active + 1} of {media.length}
            </span>
            <span className="min-w-0 [overflow-wrap:anywhere]">
              {photo.credit}
            </span>
          </figcaption>
        )}
      </figure>
      {media.length > 1 && (
        <div
          role="group"
          aria-label="Choose a package photo"
          className="flex min-w-0 flex-wrap gap-2 pt-1"
        >
          {media.map((entry, index) => (
            <PhotoChoice
              key={`${index}-${entry.image.src}`}
              photo={entry}
              index={index}
              total={media.length}
              selected={index === active}
              onSelect={() => setSelection(index)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
