"use client";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { usePersonalPassport, usePassportClaims } from "./passport-personal-ui";
import { type ClaimStatus } from "@/features/experiences/passport-personal";
import {
  ExperienceHeading,
  LocalNotice,
  LocalFeedback,
  ResetLocal,
} from "./shared";
export function AgencyStampDemo() {
  const personal = usePersonalPassport(),
    store = usePassportClaims();
  const [status, setStatus] = useState<ClaimStatus>("upcoming"),
    [completed, setCompleted] = useState<string[]>([]),
    [scenario, setScenario] = useState("valid"),
    [bookingId, setBookingId] = useState("");
  const booking = store.data.bookings.find((b) => b.id === bookingId);
  const ready = !!personal.data.profile && store.ready && !store.error;
  function generate() {
    if (!ready || status !== "completed" || !completed.length) return;
    const id = crypto.randomUUID(),
      traveler =
        scenario === "wrong-traveler"
          ? crypto.randomUUID()
          : personal.data.profile!.id;
    const value = {
      id,
      traveler,
      title: "Controlled itinerary demonstration",
      districts: ["kaski", "tanahun"],
      completedDistricts: completed,
      status:
        scenario === "ineligible"
          ? ("cancelled" as const)
          : ("completed" as const),
      date: new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kathmandu",
      }).format(new Date()),
      code: "DEMO-" + id.toUpperCase(),
      expires: Date.now() + (scenario === "expired" ? -1 : 300000),
      claimed: false,
    };
    if (store.update((s) => ({ ...s, bookings: [...s.bookings, value] })))
      setBookingId(id);
  }
  return (
    <div className="space-y-7">
      <ExperienceHeading
        name="Passport"
        title="Completed travel, collected responsibly."
        description="Development-only agency workflow demonstration. No agency, booking, traveler verification or QR credential is real."
      />
      <LocalNotice>
        Not an agency dashboard or authorized completion operation. Local data
        can be edited and is never a secure entitlement.
      </LocalNotice>
      <ol className="flex flex-wrap gap-3 text-sm">
        <li>Search / compare</li>
        <li>→ Booking summary</li>
        <li>→ Trip completion</li>
        <li>→ Demo code</li>
        <li>→ Collect</li>
      </ol>
      <Link
        className="home-text-link"
        href="/ui-preview/marketplace?destination=pokhara"
      >
        Review existing development package search and comparison
      </Link>
      {!personal.data.profile ? (
        <Link href="/passport/create" className="home-text-link">
          Create a local passport before this demonstration
        </Link>
      ) : (
        <section className="space-y-5 rounded-card border border-border bg-surface p-5 sm:p-8">
          <h2 className="font-display text-heading">
            Demonstration booking summary
          </h2>
          <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-semibold">Booking reference</dt>
              <dd>
                {booking ? "DEMO-BOOKING-" + booking.id : "Not generated"}
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Agency</dt>
              <dd>No agency connected · workflow demonstration</dd>
            </div>
            <div>
              <dt className="font-semibold">Package</dt>
              <dd>Controlled itinerary demonstration · no commercial offer</dd>
            </div>
            <div>
              <dt className="font-semibold">Traveler</dt>
              <dd>{personal.data.profile.fullName} · device-local profile</dd>
            </div>
            <div>
              <dt className="font-semibold">Dates</dt>
              <dd>Today&apos;s demonstration only; no departure confirmed</dd>
            </div>
            <div>
              <dt className="font-semibold">Eligible route</dt>
              <dd>Kaski / Pokhara and Tanahun / Bandipur</dd>
            </div>
            <div>
              <dt className="font-semibold">Pending stamps</dt>
              <dd>Completion required for each district</dd>
            </div>
          </dl>
          <form
            method="dialog"
            data-device-local-form
            onSubmit={(e) => {
              e.preventDefault();
              generate();
            }}
            className="space-y-5"
          >
            <label className="block font-semibold">
              Demonstration trip status
              <select
                disabled={!!booking}
                className="home-planning-input"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value as ClaimStatus);
                  setBookingId("");
                }}
              >
                {[
                  "upcoming",
                  "in-progress",
                  "completed",
                  "cancelled",
                  "verification-pending",
                  "disputed",
                ].map((s) => (
                  <option key={s} value={s}>
                    {s.replaceAll("-", " ")}
                  </option>
                ))}
              </select>
            </label>
            <fieldset>
              <legend className="font-semibold">
                Districts actually completed in this scenario
              </legend>
              {[
                ["kaski", "Kaski / Pokhara"],
                ["tanahun", "Tanahun / Bandipur"],
              ].map(([id, name]) => (
                <label
                  key={id}
                  className="flex min-h-control items-center gap-3"
                >
                  <input
                    type="checkbox"
                    disabled={!!booking}
                    checked={completed.includes(id!)}
                    onChange={(e) => {
                      setCompleted((s) =>
                        e.target.checked
                          ? [...s, id!]
                          : s.filter((v) => v !== id),
                      );
                      setBookingId("");
                    }}
                  />
                  {name}
                </label>
              ))}
            </fieldset>
            <label className="block font-semibold">
              Development validation scenario
              <select
                disabled={!!booking}
                className="home-planning-input"
                value={scenario}
                onChange={(e) => setScenario(e.target.value)}
              >
                <option value="valid">Valid completed itinerary</option>
                <option value="expired">Expired code</option>
                <option value="wrong-traveler">
                  Code for another synthetic traveler
                </option>
                <option value="ineligible">
                  Cancelled booking entitlement
                </option>
              </select>
            </label>
            <Button
              type="submit"
              disabled={
                !ready ||
                status !== "completed" ||
                !completed.length ||
                !!booking
              }
            >
              Prepare demo QR preview and manual code
            </Button>
            <p className="text-sm text-muted">
              Upcoming, incomplete, cancelled, pending and disputed trips cannot
              issue a claim. Each traveler requires a separate future
              account-bound entitlement.
            </p>
          </form>
          {booking && (
            <section className="space-y-4 border-t border-border pt-5">
              <h3 className="font-display text-heading">
                Demonstration collection preview
              </h3>
              <div className="flex flex-wrap gap-5">
                <svg
                  role="img"
                  aria-label="Illustrative QR preview only — not a scannable credential; use the manual demonstration code"
                  viewBox="0 0 120 120"
                  width="144"
                  height="144"
                  className="shrink-0 text-primary"
                >
                  <rect width="120" height="120" fill="white" />
                  {[
                    [6, 6],
                    [78, 6],
                    [6, 78],
                  ].map(([x, y], i) => (
                    <g
                      key={i}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="5"
                    >
                      <rect x={x} y={y} width="30" height="30" />
                      <rect x={x! + 10} y={y! + 10} width="10" height="10" />
                    </g>
                  ))}
                  <path
                    stroke="currentColor"
                    strokeWidth="6"
                    d="M48 7v23m13-10v30m20-5h24M45 47h19m-16 13h57M42 74h21m11 4v28m14-28h20m-60 16h15m32 0h17"
                  />
                </svg>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-muted">
                    Illustration only, not a scannable QR. Secure QR encoding
                    and server issuance remain future work.
                  </p>
                  <label className="mt-3 block font-semibold">
                    Manual demonstration code
                    <input
                      readOnly
                      className="home-planning-input"
                      value={booking.code}
                      onFocus={(e) => e.target.select()}
                    />
                  </label>
                  <p className="mt-2 text-sm text-muted">
                    Five-minute demo lifetime; no real credential.{" "}
                    {scenario === "expired"
                      ? "This scenario is deliberately expired."
                      : ""}
                  </p>
                </div>
              </div>
              <Link
                className="home-action bg-primary text-white"
                href="/passport/collect"
              >
                Open traveler collection interface
              </Link>
            </section>
          )}
        </section>
      )}
      <LocalFeedback {...store} />
      <Button variant="secondary" onClick={() => setBookingId("")}>
        Start another demonstration itinerary
      </Button>
      <ResetLocal
        label="agency demonstration bookings and claims only; self-recorded memories remain"
        onReset={() => {
          store.reset();
          setBookingId("");
        }}
      />
    </div>
  );
}
