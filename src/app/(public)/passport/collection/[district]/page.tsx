import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StampDetail } from "@/components/experiences/stamp-collection";
import { stampIdentity } from "@/features/experiences/stamp-registry";
export const metadata: Metadata = {
  title: "District stamp",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default async function Page({
  params,
}: {
  params: Promise<{ district: string }>;
}) {
  const { district } = await params;
  if (!stampIdentity(district)) notFound();
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="home-container v4-experience py-8 sm:py-12"
    >
      <StampDetail id={district} />
    </main>
  );
}
