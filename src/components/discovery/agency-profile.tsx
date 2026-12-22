import Link from "next/link";
import type { PublicAgencyProfile } from "@/features/discovery/agencies";
import type { PublicPackage } from "@/features/packages/contracts";
import { agencyContactLinks } from "@/features/discovery/agencies";
import { AgencyMedia } from "./agency-media";
import { VerificationSummary, ReviewSummary } from "./trust";
import { InquiryForm } from "@/components/packages/inquiry-form";
import { PackageCard } from "@/components/packages/package-card";
import { MarketplaceProvider } from "@/components/packages/marketplace-navigation";
import { normalizePackageSearch } from "@/features/search/query";
export function AgencyProfile({
  profile,
  packages = [],
  demo = false,
}: {
  profile: PublicAgencyProfile;
  packages?: readonly PublicPackage[];
  demo?: boolean;
}) {
  const links = agencyContactLinks(profile.contacts);
  const search = normalizePackageSearch({}, "2026-10-20");
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="home-container space-y-10 py-8 sm:py-12"
    >
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap gap-2 text-sm text-muted"
      >
        <Link
          href={demo ? "/ui-preview/agencies" : "/agencies"}
          className="underline"
        >
          Agency discovery
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{profile.name}</span>
      </nav>
      {demo && (
        <p className="rounded-control border border-terracotta bg-home-inset p-4 font-semibold text-primary">
          Development design demonstration. This agency and its packages are
          synthetic; no real office, contacts, verification or reviews are
          claimed.
        </p>
      )}
      {profile.cover && <AgencyMedia photo={profile.cover} />}
      <header className="grid items-start gap-6 rounded-card border border-border bg-surface p-6 sm:p-10 lg:grid-cols-[auto_minmax(0,1fr)]">
        <AgencyMedia photo={profile.logo} logo />
        <div className="min-w-0 space-y-4">
          <p className="text-sm text-muted">Travel agency profile</p>
          <h1 className="font-display text-[clamp(2rem,4vw,3.5rem)] leading-tight text-primary [overflow-wrap:anywhere]">
            {profile.name}
          </h1>
          <p className="max-w-reading leading-relaxed text-muted">
            {profile.description ||
              "An agency introduction has not been supplied."}
          </p>
          <p className="text-sm text-muted">
            Office location: {profile.officeLocation || "Not provided"}
          </p>
        </div>
      </header>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-8">
          <section>
            <h2 className="font-display text-2xl text-primary">
              Areas of focus
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {profile.specializations.length ? (
                profile.specializations.map((s) => (
                  <li
                    key={s}
                    className="rounded-pill border border-border bg-surface px-3 py-2 text-sm"
                  >
                    {s}
                  </li>
                ))
              ) : (
                <li className="text-sm text-muted">
                  Specializations not provided.
                </li>
              )}
            </ul>
          </section>
          <VerificationSummary evidence={profile.verification} />
          <ReviewSummary source={profile.reviews} />
        </div>
        <aside className="space-y-4 rounded-card border border-border bg-surface p-5 shadow-card">
          <h2 className="font-display text-2xl text-primary">
            Contact & questions
          </h2>
          <p className="text-sm leading-relaxed text-muted">
            Contact links appear only when supplied. Opening a link uses the
            external service; Ghumne does not contact an agency automatically.
          </p>
          {links.length ? (
            <ul className="flex flex-wrap gap-3">
              {links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target={
                      link.href.startsWith("https:") ? "_blank" : undefined
                    }
                    rel="noopener noreferrer"
                    className="home-text-link"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">
              No public contact details are available.
            </p>
          )}
          <a
            href="#agency-inquiry"
            className="home-action w-full bg-primary text-white"
          >
            Prepare inquiry draft
          </a>
          <p className="text-sm text-muted">
            Draft only. Delivery and availability checks are not enabled.
          </p>
        </aside>
      </div>
      <section aria-labelledby="agency-packages-title" className="space-y-5">
        <h2
          id="agency-packages-title"
          className="font-display text-3xl text-primary"
        >
          Published package information
        </h2>
        {packages.length ? (
          <MarketplaceProvider
            search={search}
            demo={demo}
            today="2026-10-20"
            comparisonEnabled={demo}
            availableIds={packages.map((p) => p.id)}
            resultMessage="Development package presentation"
          >
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {packages.map((p) => (
                <PackageCard key={p.id} item={p} search={search} demo={demo} />
              ))}
            </div>
          </MarketplaceProvider>
        ) : (
          <p className="text-muted">
            Published packages are not available from this interface yet.
          </p>
        )}
      </section>
      <section
        id="agency-inquiry"
        aria-labelledby="agency-inquiry-title"
        className="max-w-2xl space-y-5 rounded-card border border-border bg-surface p-5 sm:p-8"
      >
        <h2
          id="agency-inquiry-title"
          className="font-display text-3xl text-primary"
        >
          Prepare your questions
        </h2>
        <InquiryForm
          packageTitle="Custom trip requirements — draft only"
          agencyName={profile.name}
          initialTravelers={2}
          initialStartsOn=""
        />
      </section>
    </main>
  );
}
