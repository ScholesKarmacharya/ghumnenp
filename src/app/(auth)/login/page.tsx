import type { Metadata } from "next";
import { BrandLink } from "@/components/layout/brand-link";
import { LoginForm } from "@/components/auth/login-form";
import { safeLoginNext } from "@/features/auth/login-policy";
import { AccountSignoutNotice } from "@/components/auth/account-notice";
import { getSignupConfiguration } from "@/lib/supabase/signup-configuration";
import { getRecoveryConfiguration } from "@/lib/supabase/recovery-configuration";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const input = await searchParams;
  // Never serialize unknown query fields or raw redirect input into the form.
  const next = safeLoginNext(input.next);
  const invalid = Object.keys(input).some((key) => key !== "next") || !next;
  const signup = getSignupConfiguration();
  const recovery = getRecoveryConfiguration();
  return (
    <main
      id="main-content"
      className="flex min-h-svh flex-col items-center justify-center bg-[linear-gradient(180deg,var(--color-home-inset),var(--color-background)_55%)] px-5 py-8 sm:py-12"
    >
      <div className="w-full max-w-lg space-y-6 sm:space-y-8">
        <BrandLink prefetch={false} />
        <section
          aria-labelledby="login-heading"
          className="min-w-0 space-y-6 rounded-[1.5rem] border border-border border-t-4 border-t-terracotta bg-surface p-5 shadow-lift ring-1 ring-black/5 sm:p-10"
        >
          <header className="space-y-3">
            <p className="text-sm font-medium text-muted">
              Your Ghumne account
            </p>
            <h1
              id="login-heading"
              className="font-display text-3xl leading-tight text-primary sm:text-4xl"
            >
              Welcome back
            </h1>
            <p className="leading-relaxed text-muted">
              Sign in to continue your Nepal travel planning.
            </p>
          </header>
          <AccountSignoutNotice />
          <LoginForm
            key={next ?? "invalid"}
            next={next ?? "/"}
            invalidDestination={invalid}
            signupMode={signup?.status ?? "held"}
            recoveryMode={recovery?.status ?? "held"}
            resetReady={
              recovery?.status === "reviewed" && !!recovery.passwordPolicy
            }
          />
        </section>
        <p className="text-center text-caption leading-relaxed text-muted">
          Discover Nepal. Plan a journey that feels like you.
        </p>
      </div>
    </main>
  );
}
