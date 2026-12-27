import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
export const metadata: Metadata = {
  title: "Development Challenge scenario",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { V42Preview } = await import("@/components/experiences/v42-preview");
  const q = await searchParams;
  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className="home-container v4-experience py-8 sm:py-12"
      >
        <V42Preview
          view={typeof q.view === "string" ? q.view : "home"}
          practice={q.practice === "1"}
          kind={q.kind === "monthly" ? "monthly" : "daily"}
        />
      </main>
      <SiteFooter />
    </>
  );
}
