import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
export const metadata: Metadata = {
  title: "Passport workflow development demonstration",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default async function Page() {
  if (process.env.NODE_ENV !== "development") notFound();
  const { AgencyStampDemo } =
    await import("@/components/experiences/agency-stamp-demo");
  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className="home-container v4-experience py-8 sm:py-12"
      >
        <AgencyStampDemo />
      </main>
      <SiteFooter />
    </>
  );
}
