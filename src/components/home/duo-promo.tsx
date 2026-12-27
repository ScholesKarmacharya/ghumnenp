import Image from "next/image";
import Link from "next/link";

import camping from "../../../public/images/home/camping.webp";
import dolpoGuide from "../../../public/images/home/dolpo-guide.webp";
import { Icon } from "./icon";
import { NewsletterForm } from "./newsletter-form";

export function DuoPromo() {
  return (
    <section
      aria-label="Newsletter and travel agencies"
      className="home-container py-14 sm:py-20"
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="relative overflow-hidden rounded-lg">
          <Image
            src={camping}
            alt=""
            fill
            sizes="(max-width: 1023px) 100vw, 50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/10" />
          <div className="relative flex min-h-80 flex-col justify-end p-6 text-white sm:p-8">
            <h2 className="max-w-sm font-display text-3xl leading-tight font-medium">
              Travel stories, in your inbox
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-white/85">
              Route notes, seasonal guides and new journeys — a few times a
              year, never spam.
            </p>
            <div className="mt-5">
              <NewsletterForm />
            </div>
          </div>
        </div>
        <div className="relative overflow-hidden rounded-lg">
          <Image
            src={dolpoGuide}
            alt=""
            fill
            sizes="(max-width: 1023px) 100vw, 50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/10" />
          <div className="relative flex min-h-80 flex-col justify-end p-6 text-white sm:p-8">
            <h2 className="max-w-md font-display text-3xl leading-tight font-medium">
              Meet Nepal travel agencies
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-white/85">
              Local specialists design and run the journeys. See how agency
              publishing and reviews will work on Ghumne.
            </p>
            <Link
              href="/#for-agencies"
              className="home-action mt-5 w-fit bg-scarlet text-white hover:bg-scarlet-dark"
            >
              Contact your travel agency
              <Icon name="arrow" className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
