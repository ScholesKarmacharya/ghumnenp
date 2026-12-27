import type { Metadata } from "next";
import { RecoveryShell } from "@/components/auth/recovery-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { getRecoveryConfiguration } from "@/lib/supabase/recovery-configuration";
export const metadata: Metadata = {
  title: "Reset password",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export const dynamic = "force-dynamic";
export default function ResetPasswordPage() {
  const config = getRecoveryConfiguration();
  return (
    <RecoveryShell
      title="A fresh start"
      description="Choose a new password using your own Ghumne recovery link."
    >
      <ResetPasswordForm
        policy={config?.passwordPolicy ?? null}
        mock={config?.status === "mock"}
      />
    </RecoveryShell>
  );
}
