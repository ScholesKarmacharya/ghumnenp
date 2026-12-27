import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/recovery-shell";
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
    <AuthShell
      title="Welcome back"
      description="Sign in to continue your Nepal travel planning."
      headingId="login-heading"
    >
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
    </AuthShell>
  );
}
