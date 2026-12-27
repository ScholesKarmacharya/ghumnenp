import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { districtById } from "@/features/experiences/districts";
import { DistrictDetail } from "@/components/experiences/passport";
export const metadata: Metadata = {
  title: "District travel record",
  description:
    "Your private self-recorded district visits and related destination guides.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default async function Page({
  params,
}: {
  params: Promise<{ district: string }>;
}) {
  const { district } = await params;
  if (!districtById(district)) notFound();
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="home-container v4-experience py-8 sm:py-12"
    >
      <DistrictDetail id={district} />
    </main>
  );
}
