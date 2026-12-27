import { T } from "@/components/discovery/locale";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Help and planning FAQ",
  description:
    "When to visit Nepal, trekking permits, how group package prices work, and how Ghumne search, comparison and trip briefs help you plan.",
};

const FAQ_GROUPS: readonly {
  heading: string;
  items: readonly { question: string; answer: string }[];
}[] = [
  {
    heading: "Planning your trip",
    items: [
      {
        question: "When is the best time to visit Nepal?",
        answer:
          "Most trekking regions are clearest from March to May and September to December. October and November usually offer the sharpest mountain views. Lower Mustang sits in a rain shadow, so April to June and September to October can work even in the monsoon. Chitwan and Pokhara are most comfortable from October to March. Weather varies by altitude and year, so confirm conditions with your agency before you travel.",
      },
      {
        question: "How many days do I need for Mustang?",
        answer:
          "Access is usually by flight to Jomsom (sometimes via Pokhara), so even a short Mustang trip needs travel days at both ends. Four to five days can cover Jomsom, Kagbeni and Muktinath at a steady pace. Add extra days for Upper Mustang villages or slower acclimatization. Use the trip finder duration options to shape your brief around your available days.",
      },
      {
        question: "What about altitude sickness?",
        answer:
          "Many classic routes sleep above 3,000 metres. Ascend gradually, build in acclimatization days, drink plenty of water and tell your guide about symptoms early. Headache, nausea or unusual tiredness at altitude are signs to rest and not gain more height; worsening symptoms mean descend and seek medical help. This is general information, not medical advice — speak to a clinician before high-altitude travel if you have any health concerns.",
      },
    ],
  },
  {
    heading: "Permits and paperwork",
    items: [
      {
        question: "Which permits will I need?",
        answer:
          "Most trekking regions require entry permits — for example Annapurna, Langtang and Sagarmatha (Everest) national park or conservation area permits, plus Trekkers' Information Management System (TIMS) registration where applicable. Upper Mustang is a restricted area with additional permit rules handled through agencies. Fees and rules change, so your agency should confirm exactly what is included before you pay anything.",
      },
      {
        question: "Do I need a visa for Nepal?",
        answer:
          "Many nationalities can obtain a visa on arrival at Tribhuvan International Airport or through Nepal's online visa system, or in advance through a Nepali embassy. Rules differ by passport, so check official Nepali immigration guidance for your nationality before booking flights.",
      },
    ],
  },
  {
    heading: "Prices and what is included",
    items: [
      {
        question: "What does “group total” mean?",
        answer:
          "Package prices on Ghumne are shown as a total for your whole group, calculated from the agency's base price (per person or per group) plus mandatory charges. Optional costs like extra porters or room upgrades are not added to that total. If necessary excluded costs are not priced yet, the package says so explicitly — the total is then not a whole-trip budget.",
      },
      {
        question: "Is the price a quote I can book?",
        answer:
          "No. Prices are indicative package charges to help you compare. Live booking and payment are not available on Ghumne yet, and agency-reported availability always needs reconfirmation. Never treat a displayed total as a confirmed price until an agency confirms it in writing.",
      },
      {
        question: "Why do some packages show “Request Quote”?",
        answer:
          "That means the agency has not provided everything needed for a reliable total — for example a required charge is unpriced, or no single price rule covers your group size and dates. We show “Request Quote” instead of guessing a number.",
      },
    ],
  },
  {
    heading: "How Ghumne works",
    items: [
      {
        question: "What is a trip brief?",
        answer:
          "A trip brief is a short summary of your preferences — destination ideas, starting hub, duration, whole-group budget preference, travelers, season and interests. You create and download it here; it stays in your browser and is not sent to any agency yet. When live inquiries open, the same preferences can become your inquiry.",
      },
      {
        question: "Where do my saved trips live?",
        answer:
          "Saved trips (the heart buttons) and recently viewed packages are kept in this browser on this device only. They are not synced to an account, and clearing your browser storage removes them.",
      },
      {
        question: "Can I book or pay on Ghumne?",
        answer:
          "Not yet. Ghumne is currently for discovery, comparison and personal trip planning. There is no booking, payment collection or traveler-protection service on this site, and live agency packages are being prepared.",
      },
    ],
  },
  {
    heading: "Your account",
    items: [
      {
        question: "I forgot my password. What can I do?",
        answer:
          "Use the recovery link from the sign-in page to request a password reset email, then follow the link in that email to choose a new password. If the email does not arrive, check spam folders before requesting another link.",
      },
      {
        question: "Why is registration not open yet?",
        answer:
          "Traveler accounts are being prepared carefully and will open once email confirmation and account security checks are complete. Existing accounts can sign in as usual.",
      },
    ],
  },
] as const;

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_GROUPS.flatMap((group) =>
    group.items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  ),
};

export default function FaqPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="home-container py-12 sm:py-16"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="max-w-3xl">
        <p className="mb-3 text-sm font-medium text-muted">Help and planning</p>
        <h1 className="font-display text-title font-semibold text-primary">
          Frequently asked questions
        </h1>
        <p className="mt-3 leading-relaxed text-muted">
          The short version: come in spring or autumn, sort permits through your
          agency, and treat every price on Ghumne as a comparison aid — not a
          booking. Details below.
        </p>
      </div>

      <div className="mt-10 max-w-3xl space-y-10">
        {FAQ_GROUPS.map((group) => (
          <section key={group.heading} aria-labelledby={`faq-${group.heading}`}>
            <h2
              id={`faq-${group.heading}`}
              className="font-display text-2xl font-semibold text-primary"
            >
              {group.heading}
            </h2>
            <div className="mt-4 divide-y divide-border border-y border-border">
              {group.items.map((item) => (
                <details key={item.question} className="group">
                  <summary className="flex min-h-control cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium text-primary [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <span
                      aria-hidden="true"
                      className="shrink-0 text-muted transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="pr-8 pb-5 leading-relaxed text-muted">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>

      <p className="mt-12 max-w-3xl text-sm leading-relaxed text-muted">
        Still deciding where to start?{" "}
        <Link
          href="/#trip-finder"
          className="font-medium text-primary underline underline-offset-4"
        >
          <T>{"Create a trip brief"}</T>
        </Link>{" "}
        or{" "}
        <Link
          href="/packages"
          className="font-medium text-primary underline underline-offset-4"
        >
          browse travel packages
        </Link>
        .
      </p>
    </main>
  );
}
