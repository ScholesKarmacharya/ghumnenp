"use client";
import Image from "next/image";
import { useState } from "react";
import { Icon } from "@/components/home/icon";
import photographs from "../../../public/images/discovery/photography.json";

export function EditorialPhoto({
  slug,
  priority = false,
  className = "aspect-[4/3]",
  sizes = "(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw",
}: {
  slug: string;
  priority?: boolean;
  className?: string;
  sizes?: string;
}) {
  const [failed, setFailed] = useState(false);
  const photo = photographs.find((p) => p.slug === slug);
  return (
    <div
      className={`relative min-w-0 overflow-hidden bg-home-inset ${className}`}
    >
      {photo && !failed ? (
        <Image
          src={photo.file}
          alt={photo.alt}
          fill
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          onError={() => setFailed(true)}
          className="object-cover"
        />
      ) : (
        <div className="absolute inset-0 grid place-content-center gap-3 p-4 text-center text-primary">
          <Icon name="mountain" className="mx-auto size-10" />
          <p className="text-sm">Destination photograph unavailable</p>
        </div>
      )}
    </div>
  );
}
export function PhotoCredit({ slug }: { slug: string }) {
  const p = photographs.find((p) => p.slug === slug);
  return p ? (
    <p className="text-sm leading-relaxed text-muted">
      Photo:{" "}
      <a
        href={p.source}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-4"
      >
        {p.author}
      </a>{" "}
      ·{" "}
      <a
        href={p.licenseUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-4"
      >
        {p.license}
      </a>
      . Resized and converted to WebP; display may crop. Adapted images retain
      the source licence.
    </p>
  ) : null;
}
