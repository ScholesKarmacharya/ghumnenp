import type { Metadata } from "next";
import { T } from "@/components/discovery/locale";
import { AuthShell } from "@/components/auth/recovery-shell";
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
    <AuthShell
      title="Start your next journey"
      description="Create a traveler account for your Nepal travel planning."
      headingId="signup-heading"
    >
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
            We are preparing traveler registration. Existing travelers can sign
            in.
          </p>
          <ButtonLink href="/login" variant="secondary" prefetch={false}>
            <T>{"Sign in"}</T>
          </ButtonLink>
        </div>
      )}
    </AuthShell>
  );
}
