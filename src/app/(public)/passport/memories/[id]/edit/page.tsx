import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MemoryForm } from "@/components/experiences/memory-form";
export const metadata: Metadata = {
  title: "Edit travel memory",
  description: "Edit only a memory present in this browser.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  )
    notFound();
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="home-container v4-experience py-8 sm:py-12"
    >
      <MemoryForm id={id} />
    </main>
  );
}
