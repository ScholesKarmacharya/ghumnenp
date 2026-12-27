import type { Metadata } from "next";
import { MemoryForm } from "@/components/experiences/memory-form";
import { districtById } from "@/features/experiences/districts";
export const metadata: Metadata = {
  title: "Add a travel memory",
  description:
    "Record a private text memory with an optional unsaved local photograph preview.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const q = await searchParams;
  const district =
    typeof q.district === "string" && districtById(q.district)
      ? q.district
      : "";
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="home-container v4-experience py-8 sm:py-12"
    >
      <MemoryForm district={district} />
    </main>
  );
}
