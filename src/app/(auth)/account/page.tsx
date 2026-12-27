import type { Metadata } from "next";
import { AccountPanel } from "@/components/auth/account-panel";
import { AccountExperienceOverview } from "@/components/experiences/account-overview";
import { RecoveryShell } from "@/components/auth/recovery-shell";
import { accountMockMode } from "@/lib/supabase/account-configuration";
export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export const dynamic = "force-dynamic";
// This document/RSC contains no private data. Every private read and mutation
// goes through the independently authorized server DAL, including revalidation.
export default function AccountPage() {
  return (
    <RecoveryShell
      accountOverview
      title="Your Ghumne account"
      description="Your personal details for planning a journey through Nepal."
    >
      <AccountPanel mock={accountMockMode()} />
      <AccountExperienceOverview />
    </RecoveryShell>
  );
}
