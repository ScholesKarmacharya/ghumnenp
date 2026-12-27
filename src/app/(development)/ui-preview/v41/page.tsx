import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
export const metadata: Metadata = {
  title: "V4.1 development acceptance scenarios",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default async function Page() {
  if (process.env.NODE_ENV !== "development") notFound();
  const { V41Scenarios } =
    await import("@/components/experiences/v41-scenarios");
  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className="home-container v4-experience py-8 sm:py-12"
      >
        <V41Scenarios />
      </main>
      <SiteFooter />
    </>
  );
}
