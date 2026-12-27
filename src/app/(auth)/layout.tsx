import Image from "next/image";
import type { ReactNode } from "react";
import hero from "../../../public/images/home/langtang-sunset.webp";
export default function TravelerAuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <aside
        aria-label="Nepal travel inspiration"
        className="relative hidden min-w-0 overflow-hidden bg-primary text-white lg:block"
      >
        <div className="sticky top-0 flex min-h-svh flex-col justify-end p-10 xl:p-16">
          <Image
            src={hero}
            alt="Sunset over the Himalayan ridges of Langtang National Park, Nepal"
            fill
            sizes="45vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(23,61,56,0.95),rgba(23,61,56,0.05)_85%)]" />
          <div className="relative space-y-5">
            <p className="text-sm text-white/90">A little time. A new place.</p>
            <h2 className="max-w-md font-display text-[clamp(2rem,4vw,3.75rem)] leading-tight">
              Make room for your next story.
            </h2>
            <p className="max-w-md leading-relaxed text-white/90">
              Discover Nepal at your pace. Explore freely and keep your planning
              on your own terms.
            </p>
            <p className="pt-5 text-sm text-white/80">
              Langtang National Park · Photo © Sergey Pesterev / Wikimedia
              Commons ·{" "}
              <a
                className="underline"
                href="https://creativecommons.org/licenses/by-sa/4.0/"
                target="_blank"
                rel="noopener noreferrer"
              >
                CC BY-SA 4.0
              </a>
              . Resized and cropped.
            </p>
          </div>
        </div>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
