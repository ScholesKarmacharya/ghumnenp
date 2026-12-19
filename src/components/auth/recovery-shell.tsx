import type { ReactNode } from "react";
import { BrandLink } from "@/components/layout/brand-link";
export function RecoveryShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main
      id="main-content"
      className="flex min-h-svh flex-col items-center justify-center bg-[linear-gradient(180deg,var(--color-home-inset),var(--color-background)_55%)] px-5 py-8 sm:py-12"
    >
      <div className="w-full max-w-lg space-y-6 sm:space-y-8">
        <BrandLink prefetch={false} />
        <section
          aria-labelledby="recovery-heading"
          className="min-w-0 space-y-6 rounded-[1.5rem] border border-border border-t-4 border-t-terracotta bg-surface p-5 shadow-lift ring-1 ring-black/5 sm:p-10"
        >
          <header className="space-y-3">
            <p className="text-sm font-medium text-muted">
              Your Ghumne account
            </p>
            <h1
              id="recovery-heading"
              className="font-display text-3xl leading-tight text-primary sm:text-4xl"
            >
              {title}
            </h1>
            <p className="leading-relaxed text-muted">{description}</p>
          </header>
          {children}
        </section>
        <p className="text-center text-caption leading-relaxed text-muted">
          Discover Nepal. Plan a journey that feels like you.
        </p>
      </div>
    </main>
  );
}
