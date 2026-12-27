import type { Metadata } from "next";

import { RecoveryShell } from "@/components/auth/recovery-shell";
import { NotificationsCenter } from "@/components/v5/notifications-center";

export const metadata: Metadata = {
  title: "Travel alerts",
  description:
    "Your Ghumne notification center — package, passport, challenge, together and journal alerts from this device.",
  robots: { index: false, follow: false },
};

export default function NotificationsPage() {
  return (
    <RecoveryShell
      title="Travel alerts"
      description="Updates from your own Ghumne activity on this device. Nothing is emailed, texted or pushed from the browser."
      accountOverview
    >
      <NotificationsCenter />
    </RecoveryShell>
  );
}
