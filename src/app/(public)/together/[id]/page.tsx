import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TogetherDetail } from "@/components/experiences/together";
export const metadata: Metadata = {
  title: "Together private planning",
  description:
    "This draft can only be read from the device that saved it. No live membership is implied.",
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
      <TogetherDetail id={id} workspace={false} />
    </main>
  );
}
