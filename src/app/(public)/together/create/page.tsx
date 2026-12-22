import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TogetherForm } from "@/components/experiences/together-form";
export const metadata: Metadata = {
  title: "Create a group trip draft",
  description:
    "A guided private plan, never a published group or confirmed departure.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const q = await searchParams;
  const id = typeof q.edit === "string" ? q.edit : undefined;
  if (
    id &&
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  )
    notFound();
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="home-container v4-experience py-8 sm:py-12"
    >
      <TogetherForm id={id} />
    </main>
  );
}
