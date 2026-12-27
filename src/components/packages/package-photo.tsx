"use client";

import Image from "next/image";
import { useState } from "react";
import type { PublicPackage } from "@/features/packages/contracts";
import { Icon } from "@/components/home/icon";

export function PackagePhoto({
  photo,
  placement = false,
  compact = false,
  variant = "card",
  sizes = "(max-width: 767px) calc(100vw - 40px), (max-width: 1023px) calc(50vw - 30px), (max-width: 1359px) calc(50vw - 208px), 472px",
  loading,
  wide = false,
}: {
  photo?: PublicPackage["media"][number];
  placement?: boolean;
  compact?: boolean;
  variant?: "card" | "detail";
  sizes?: string;
  loading?: "eager" | "lazy";
  wide?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const fallback = !photo || failed;
  const detailAspect = wide
    ? "aspect-[16/10] sm:aspect-[2/1] lg:aspect-[5/2]"
    : "aspect-[16/9]";
  return (
    <div
      className={`relative overflow-hidden bg-home-inset ${fallback ? "grid grid-cols-1" : variant === "detail" ? detailAspect : "aspect-[16/10]"} ${variant === "detail" ? "rounded-card shadow-card ring-1 ring-black/10" : ""} ${placement ? "md:aspect-auto md:min-h-72" : ""}`}
    >
      {photo && !failed ? (
        <Image
          src={photo.image}
          alt={photo.alt}
          fill
          sizes={sizes}
          loading={loading}
          placeholder={photo.image.blurDataURL ? "blur" : "empty"}
          onError={() => setFailed(true)}
          className={
            variant === "detail"
              ? "object-cover"
              : "home-card-image object-cover"
          }
        />
      ) : (
        <>
          {fallback && (
            <div
              aria-hidden="true"
              className={`col-start-1 row-start-1 w-full min-w-0 self-start ${variant === "detail" ? detailAspect : "aspect-[16/10]"}`}
            />
          )}
          <div
            className={`relative col-start-1 row-start-1 flex min-h-40 min-w-0 flex-col items-center justify-center text-center text-primary [overflow-wrap:anywhere] ${compact ? "gap-2 p-3" : "gap-3 p-[min(1.5rem,24px)]"} ${placement ? "pt-[min(5rem,80px)]" : ""}`}
          >
            <Icon
              name="mountain"
              className={`${compact ? "size-5" : "size-10"} text-muted`}
            />
            <p className="text-sm font-medium">Photo unavailable</p>
            {!compact && (
              <p className="text-sm text-muted">
                Explore the journey details below
              </p>
            )}
          </div>
        </>
      )}
      {placement && (
        <span className="absolute top-3 left-3 rounded-control border border-border bg-white px-3 py-1.5 text-sm font-semibold text-primary">
          Sponsored
        </span>
      )}
    </div>
  );
}
