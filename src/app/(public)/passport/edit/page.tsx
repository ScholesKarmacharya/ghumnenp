import type { Metadata } from "next";
import { PassportRegistration } from "@/components/experiences/passport-personal-ui";
export const metadata: Metadata = {
  title: "Edit your Passport",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default function Page() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="home-container v4-experience py-8 sm:py-12"
    >
      <PassportRegistration edit />
    </main>
  );
}
