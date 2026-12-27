import type { ReactNode } from "react";
import { BrandLink } from "@/components/layout/brand-link";
import { T, LanguageSelect } from "@/components/discovery/locale";

export function AuthShell({
  title,
  description,
  headingId,
  wide = false,
  children,
}: {
  title: string;
  description: string;
  headingId: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <main
      id="main-content"
      className="flex min-h-svh flex-col items-center justify-center bg-[linear-gradient(180deg,var(--color-home-inset),var(--color-background)_55%)] px-5 py-10 sm:py-12"
    >
      <div className="flex w-full items-center justify-center">
        <div
          className={`min-w-0 w-full space-y-6 sm:space-y-8 ${wide ? "max-w-4xl" : "max-w-lg"}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end">
            <span className="lg:hidden">
              <BrandLink prefetch={false} />
            </span>
            <LanguageSelect />
          </div>
          <section
            aria-labelledby={headingId}
            className="min-w-0 overflow-hidden rounded-[1.5rem] border border-border bg-surface shadow-lift ring-1 ring-black/5"
          >
            <header className="bg-scarlet-dark px-5 py-5 text-white sm:px-8">
              <p className="text-sm font-medium text-white/75">
                <T>{"Your Ghumne account"}</T>
              </p>
              <h1
                id={headingId}
                className="mt-1 font-display text-3xl leading-tight sm:text-4xl"
              >
                <T>{title}</T>
              </h1>
              <p className="mt-2 leading-relaxed text-white/85">
                <T>{description}</T>
              </p>
            </header>
            <div className="space-y-6 p-5 sm:p-8">{children}</div>
          </section>
          <p className="text-center text-caption leading-relaxed text-muted">
            Discover Nepal. Plan a journey that feels like you.
          </p>
        </div>
      </div>
    </main>
  );
}

export function RecoveryShell({
  title,
  description,
  children,
  accountOverview = false,
}: {
  title: string;
  description: string;
  children: ReactNode;
  accountOverview?: boolean;
}) {
  return (
    <AuthShell
      title={title}
      description={description}
      headingId="recovery-heading"
      wide={accountOverview}
    >
      {children}
    </AuthShell>
  );
}
