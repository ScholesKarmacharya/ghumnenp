import Link from "next/link";
import { T } from "@/components/discovery/locale";
import { Icon, type IconName } from "@/components/home/icon";
const cards: {
  name: string;
  title: string;
  description: string;
  action: string;
  href: string;
  icon: IconName;
  note: string;
}[] = [
  {
    name: "Discover",
    title: "Find your next adventure.",
    description:
      "Explore destinations and compare travel packages from multiple agencies.",
    action: "Explore Nepal",
    href: "/discover",
    icon: "compass",
    note: "Destination guides and planning available. Live agency offers are not connected.",
  },
  {
    name: "Passport",
    title: "Every journey leaves a memory.",
    description:
      "Record your journeys and track the places you have explored across Nepal.",
    action: "Start your passport",
    href: "/passport",
    icon: "book",
    note: "Private, self-recorded memories on this device.",
  },
  {
    name: "Challenge",
    title: "How well do you know Nepal?",
    description: "Answer five daily questions and earn Ghumne Points.",
    action: "Play today's challenge",
    href: "/challenge",
    icon: "challenge",
    note: "Local demonstration points. No cash value or redemption.",
  },
  {
    name: "Together",
    title: "Never travel alone.",
    description: "Discover travel companions and group journeys.",
    action: "Find travel companions",
    href: "/together",
    icon: "people",
    note: "Plan privately today. Live companions and departures are not available.",
  },
];
export function ExperienceEntries() {
  return (
    <section
      aria-labelledby="core-experiences-title"
      className="home-container border-b border-border py-10 sm:py-12"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h2
          id="core-experiences-title"
          className="font-display text-section text-primary"
        >
          <T>More ways to make Nepal yours.</T>
        </h2>
        <p className="text-sm text-muted">Four experiences. One Ghumne.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c, i) => (
          <article
            key={c.name}
            className={`flex min-w-0 flex-col border-t-2 p-5 ${i % 2 ? "border-terracotta bg-home-inset" : "border-primary bg-surface"}`}
          >
            <div className="flex items-center gap-3 text-primary">
              <Icon name={c.icon} />
              <p className="text-sm font-semibold">
                Ghumne <T>{c.name}</T>
              </p>
            </div>
            <h3 className="mt-4 font-display text-heading text-primary">
              <T>{c.title}</T>
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {c.description}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">{c.note}</p>
            <Link href={c.href} className="home-text-link mt-auto pt-4">
              <T>{c.action}</T>
              <Icon name="arrow" />
            </Link>
            {c.name === "Discover" && (
              <Link href="/discover/surprise-me" className="home-text-link">
                Surprise Me — reveal a destination
                <Icon name="arrow" className="size-4" />
              </Link>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
