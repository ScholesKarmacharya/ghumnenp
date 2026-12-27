"use client";
import Image from "next/image";
import { useState } from "react";
import type { PublicPackage } from "@/features/packages/contracts";
import { Icon } from "@/components/home/icon";

export function AgencyMedia({
  photo,
  logo = false,
}: {
  photo?: PublicPackage["media"][number];
  logo?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (!photo && !logo) return null;
  return (
    <figure className={logo ? "w-24 min-w-0 space-y-2" : "min-w-0 space-y-2"}>
      <div
        className={`relative overflow-hidden rounded-control bg-home-inset ${logo ? "aspect-square" : "aspect-[21/8]"}`}
      >
        {photo && !failed ? (
          <Image
            src={photo.image}
            alt={photo.alt}
            fill
            sizes={logo ? "6rem" : "(max-width: 767px) 100vw, 80vw"}
            className={logo ? "object-contain p-2" : "object-cover"}
            onError={() => setFailed(true)}
          />
        ) : (
          <span
            role="img"
            aria-label={
              logo
                ? "Agency logo not provided"
                : "Agency photograph unavailable"
            }
            className="absolute inset-0 grid place-content-center text-primary"
          >
            <Icon name="compass" className="size-10" />
          </span>
        )}
      </div>
      {photo?.credit && (
        <figcaption className="text-sm leading-relaxed text-muted [overflow-wrap:anywhere]">
          {photo.credit}
        </figcaption>
      )}
    </figure>
  );
}
