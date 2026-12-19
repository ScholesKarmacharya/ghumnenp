import type { Metadata } from "next";
import { RecoveryShell } from "@/components/auth/recovery-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { getRecoveryConfiguration } from "@/lib/supabase/recovery-configuration";
export const metadata: Metadata = {
  title: "Forgot password",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export const dynamic = "force-dynamic";
export default function ForgotPasswordPage() {
  const config = getRecoveryConfiguration();
  return (
    <RecoveryShell
      title="Find your way back"
      description="Request a link to reset your Ghumne password."
    >
      <ForgotPasswordForm enabled={!!config} mock={config?.status === "mock"} />
    </RecoveryShell>
  );
}
