import type { Metadata } from "next";
import { BrandLink } from "@/components/layout/brand-link";
import { EmailConfirmation } from "@/components/auth/email-confirmation";

export const metadata: Metadata = {
  title: "Confirm your email",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export const dynamic = "force-dynamic";

export default function ConfirmEmailPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-[linear-gradient(180deg,var(--color-home-inset),var(--color-background)_55%)] px-5 py-12">
      <div className="w-full max-w-lg space-y-8">
        <BrandLink prefetch={false} />
        <div className="rounded-[1.5rem] border border-border border-t-4 border-t-terracotta bg-surface p-6 shadow-lift ring-1 ring-black/5 sm:p-10">
          <EmailConfirmation />
        </div>
        <p className="text-center text-caption text-muted">
          Discover Nepal. Plan a journey that feels like you.
        </p>
      </div>
    </main>
  );
}
