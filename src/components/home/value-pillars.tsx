import Link from "next/link";
import { Icon } from "./icon";
import { SectionHeading } from "./section-heading";

const steps: readonly {
  title: string;
  description: string;
  href: string;
  cta: string;
}[] = [
  {
    title: "Search a destination",
    description:
      "Start with a place — Mustang, Pokhara, Chitwan or somewhere new. Add your group size and dates as preferences, not commitments.",
    href: "#destinations",
    cta: "Browse destinations",
  },
  {
    title: "Compare packages",
    description:
      "See whole-group prices, what is included and not included, and day-by-day plans side by side. Live agency offers are on the way — no booking or payment happens here yet.",
    href: "/packages",
    cta: "Browse packages",
  },
  {
    title: "Create your trip brief",
    description:
      "Answer a few questions about your pace, budget and interests. The brief stays in this browser — download it for your planning; agencies cannot see it yet.",
    href: "#trip-finder",
    cta: "Build your trip brief",
  },
];

export function ValuePillars() {
  return (
    <section
      aria-labelledby="principles-title"
      className="home-container py-14 sm:py-20"
    >
      <div className="mx-auto mb-10 max-w-4xl text-center">
        <SectionHeading
          centered
          className="max-w-none"
          id="principles-title"
          eyebrow="New to Ghumne"
          title="Three steps to your Nepal trip."
          description="You do not need an account or a fixed plan to start. Pick a place, look at real package details, then shape the trip around you."
        />
      </div>
      <div className="grid gap-x-6 gap-y-10 md:grid-cols-3">
        {steps.map((step, index) => (
          <article
            key={step.title}
            className="border-t-2 border-primary/25 pt-6"
          >
            <span
              aria-hidden="true"
              className="mb-5 flex size-11 items-center justify-center rounded-full bg-primary font-display text-lg font-semibold text-white shadow-sm"
            >
              {index + 1}
            </span>
            <h3 className="font-display text-xl leading-[1.35] font-semibold">
              {step.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {step.description}
            </p>
            <Link href={step.href} className="home-text-link mt-4">
              {step.cta}
              <Icon name="arrow" className="size-4" />
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
