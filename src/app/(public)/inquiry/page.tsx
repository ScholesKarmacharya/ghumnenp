import type { Metadata } from "next";
import { InquiryForm } from "@/components/packages/inquiry-form";
export const metadata: Metadata = {
  title: "Prepare a private trip inquiry",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default function InquiryDraftPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="home-container py-10 sm:py-14"
    >
      <section className="max-w-2xl space-y-6">
        <header className="space-y-3">
          <p className="text-sm text-muted">Questions worth asking</p>
          <h1 className="font-display text-4xl leading-tight text-primary">
            Put your trip questions in order.
          </h1>
          <p className="leading-relaxed text-muted">
            Prepare a private custom-trip draft. Agency selection, matching and
            delivery are not available.
          </p>
        </header>
        <div className="rounded-card border border-border bg-surface p-5 sm:p-8">
          <InquiryForm
            packageTitle="Custom Nepal trip — draft only"
            agencyName="Not selected — no agency contacted"
            initialTravelers={2}
            initialStartsOn=""
          />
        </div>
      </section>
    </main>
  );
}
