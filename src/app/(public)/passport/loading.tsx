import { ExperienceLoading } from "@/components/experiences/feedback";

export default function PassportLoading() {
  return (
    <>
      <ExperienceLoading />
      <noscript>
        <p className="home-container py-6">
          Device-local Passport creation needs JavaScript. No personal details
          were sent or stored.
        </p>
      </noscript>
    </>
  );
}
