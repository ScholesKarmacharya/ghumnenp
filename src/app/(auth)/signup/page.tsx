import type { Metadata } from "next";
import { BrandLink } from "@/components/layout/brand-link";
import { ButtonLink } from "@/components/ui/link";
import { SignupForm } from "@/components/auth/signup-form";
import { getSignupConfiguration } from "@/lib/supabase/signup-configuration";

export const metadata: Metadata = {
  title: "Create a traveler account",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export const dynamic = "force-dynamic";

export default function SignupPage() {
  const configuration = getSignupConfiguration();
  return (
    <main
      id="main-content"
      className="flex min-h-svh flex-col items-center justify-center bg-[linear-gradient(180deg,var(--color-home-inset),var(--color-background)_55%)] px-5 py-8 sm:py-12"
    >
      <div className="w-full max-w-lg space-y-6 sm:space-y-8">
        <BrandLink prefetch={false} />
        <section
          aria-labelledby="signup-heading"
          className="min-w-0 space-y-6 rounded-[1.5rem] border border-border border-t-4 border-t-terracotta bg-surface p-5 shadow-lift ring-1 ring-black/5 sm:p-10"
        >
          <header className="space-y-3">
            <p className="text-sm font-medium text-muted">
              Your Ghumne account
            </p>
            <h1
              id="signup-heading"
              className="font-display text-3xl leading-tight text-primary sm:text-4xl"
            >
              Start your next journey
            </h1>
            <p className="leading-relaxed text-muted">
              Create a traveler account for your Nepal travel planning.
            </p>
          </header>
          {configuration ? (
            <SignupForm
              policy={configuration.passwordPolicy}
              mock={configuration.status === "mock"}
            />
          ) : (
            <div className="space-y-4">
              <h2 className="font-display text-2xl text-primary">
                Registration is not open yet
              </h2>
              <p className="leading-relaxed text-muted">
                We are preparing traveler registration. Existing travelers can
                sign in.
              </p>
              <ButtonLink href="/login" variant="secondary" prefetch={false}>
                Sign in
              </ButtonLink>
            </div>
          )}
        </section>
        <p className="text-center text-caption leading-relaxed text-muted">
          Discover Nepal. Plan a journey that feels like you.
        </p>
      </div>
    </main>
  );
}
