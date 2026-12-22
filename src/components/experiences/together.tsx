"use client";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { T, useLocale } from "@/components/discovery/locale";
import {
  EditorialPhoto,
  PhotoCredit,
} from "@/components/discovery/editorial-photo";
import { districtById } from "@/features/experiences/districts";
import {
  togetherSchema,
  emptyTogether,
  filterGroupDrafts,
  groupEstimate,
  groupPlanningText,
  requestStatuses,
  groupInterests,
  type TogetherFilters,
  type GroupDraft,
} from "@/features/experiences/together";
import { localKeys, useLocalRecords } from "./local-store";
import {
  ExperienceHeading,
  LocalNotice,
  LocalFeedback,
  ResetLocal,
} from "./shared";
export function useTogether() {
  return useLocalRecords(localKeys.together, togetherSchema, emptyTogether);
}
export const npr = (minor: number) =>
  new Intl.NumberFormat("en-NP", {
    style: "currency",
    currency: "NPR",
    maximumFractionDigits: 2,
  }).format(minor / 100);
const blankFilters: TogetherFilters = {
  term: "",
  departure: "",
  date: "",
  duration: "",
  group: "",
  budget: "",
  interest: "",
  type: "",
};
export function TogetherHome() {
  const { t } = useLocale();
  const store = useTogether();
  const [filters, setFilters] = useState(blankFilters);
  const visible = filterGroupDrafts(store.data.drafts, filters);
  const set = (key: keyof TogetherFilters, value: string) =>
    setFilters((p) => ({ ...p, [key]: value }));
  return (
    <div className="space-y-8">
      <ExperienceHeading
        name="Together"
        title="Never travel alone."
        description="Make space for a shared journey. Plan a group idea privately today; discover companions and agency departures when the service is ready."
      >
        <Link
          href="/together/create"
          className="home-action bg-primary text-white"
        >
          <T>Create a local trip draft</T>
        </Link>
      </ExperienceHeading>
      <LocalNotice>
        Only your own device-local drafts are shown. No live trips, companion
        matching, verified organizers or real memberships are available.
      </LocalNotice>
      <LocalFeedback {...store} />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="min-w-0 overflow-hidden rounded-card border border-border bg-surface">
          <EditorialPhoto
            slug="bandipur"
            className="w-full min-h-48 aspect-[2/1]"
          />
          <div className="space-y-3 p-6">
            <p className="text-sm font-semibold text-muted">
              COMMUNITY JOURNEYS
            </p>
            <h2 className="font-display text-heading text-primary">
              <T>Find travel companions</T>
            </h2>
            <p className="text-muted">
              Start with a destination and a thoughtful plan. Community matching
              is not live. The future service will start with adults, private
              join requests and safety review.
            </p>
            <Link className="home-text-link" href="/together/create">
              Plan a companion trip
            </Link>
          </div>
        </section>
        <section className="min-w-0 rounded-card border border-border bg-home-inset v4-panel p-6 sm:p-8">
          <p className="text-sm font-semibold text-muted">
            AGENCY-ORGANIZED DEPARTURES
          </p>
          <h2 className="mt-3 font-display text-section text-primary">
            A shared route. A clear organizer.
          </h2>
          <p className="mt-4 leading-relaxed text-muted">
            Agency-led group departures are planned as Together&apos;s first
            live experience. There are no connected departures or confirmed
            places yet.
          </p>
          <p className="mt-4 text-sm text-muted">
            Agency identity, publishing eligibility, dates, pricing and
            availability must be verified before listing.
          </p>
          <Link href="/packages" className="home-text-link mt-4">
            Explore package discovery
          </Link>
        </section>
      </div>
      <PhotoCredit slug="bandipur" />
      <section className="space-y-5" aria-labelledby="local-groups">
        <div className="flex flex-wrap justify-between gap-3">
          <h2
            id="local-groups"
            className="font-display text-section text-primary"
          >
            <T>Your private trip drafts</T>
          </h2>
          <span className="text-sm text-muted">Not public listings</span>
        </div>
        <details
          className="rounded-card border border-border bg-surface p-5"
          open
        >
          <summary className="min-h-control cursor-pointer font-semibold text-primary">
            Filter your local plans
          </summary>
          <form
            data-device-local-form
            aria-label="Local trip filters"
            onSubmit={(e) => e.preventDefault()}
            className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <label className="text-sm font-semibold">
              <T>Destination</T>
              <input
                className="home-planning-input"
                type="search"
                maxLength={100}
                value={filters.term}
                onChange={(e) => set("term", e.target.value)}
              />
            </label>
            <label className="text-sm font-semibold">
              <T>Departure city</T>
              <input
                className="home-planning-input"
                maxLength={80}
                value={filters.departure}
                onChange={(e) => set("departure", e.target.value)}
              />
            </label>
            <label className="text-sm font-semibold">
              <T>Preferred start date</T>
              <input
                type="date"
                className="home-planning-input"
                value={filters.date}
                onChange={(e) => set("date", e.target.value)}
              />
            </label>
            <label className="text-sm font-semibold">
              Maximum duration (days)
              <input
                type="number"
                min={1}
                max={60}
                className="home-planning-input"
                value={filters.duration}
                onChange={(e) => set("duration", e.target.value)}
              />
            </label>
            <label className="text-sm font-semibold">
              Minimum draft capacity
              <input
                type="number"
                min={2}
                max={20}
                className="home-planning-input"
                value={filters.group}
                onChange={(e) => set("group", e.target.value)}
              />
            </label>
            <label className="text-sm font-semibold">
              Maximum estimate / person (NPR)
              <input
                type="number"
                min={0}
                max={1000000}
                className="home-planning-input"
                value={filters.budget}
                onChange={(e) => set("budget", e.target.value)}
              />
            </label>
            <label className="text-sm font-semibold">
              <T>Travel interests</T>
              <select
                className="home-planning-input"
                value={filters.interest}
                aria-label={t("Travel interests")}
                onChange={(e) => set("interest", e.target.value)}
              >
                <option value="">Any interest</option>
                {groupInterests.map((i) => (
                  <option key={i}>{i}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              <T>Group type</T>
              <select
                className="home-planning-input"
                value={filters.type}
                aria-label={t("Group type")}
                onChange={(e) => set("type", e.target.value)}
              >
                <option value="">All types</option>
                <option value="community">Community idea · local draft</option>
                <option value="agency">Agency departures · unavailable</option>
              </select>
            </label>
            <Button
              variant="secondary"
              onClick={() => setFilters(blankFilters)}
            >
              Clear local filters
            </Button>
          </form>
        </details>
        <p role="status" className="text-sm text-muted">
          {visible.length} local draft(s) match. No live group availability is
          checked.
        </p>
        {visible.length ? (
          <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visible.map((g) => (
              <li key={g.id} className="min-w-0">
                <GroupCard group={g} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-card border border-dashed border-border-strong v4-panel p-6 sm:p-8">
            <h3 className="font-display text-heading text-primary">
              The journey can start with an idea.
            </h3>
            <p className="my-3 text-muted">
              {store.data.drafts.length
                ? "No private draft matches these preferences. Clear the filters or change your search."
                : "You have no local trip drafts. Create a plan to explore dates, budgets and group preferences without publishing anything."}
            </p>
            <Link href="/together/create" className="home-text-link">
              Create your first local draft
            </Link>
          </div>
        )}
      </section>
      <SafetyNote />
      <ResetLocal
        label="Together trip drafts, simulated requests and planning notes"
        onReset={store.reset}
      />
    </div>
  );
}
function groupPhoto(g: GroupDraft) {
  return districtById(g.district)?.guides[0] ?? "";
}
export function GroupCard({ group: g }: { group: GroupDraft }) {
  return (
    <article className="h-full min-w-0 overflow-hidden rounded-card border border-border bg-surface">
      <EditorialPhoto
        slug={groupPhoto(g)}
        className="w-full min-h-48 aspect-[2/1]"
      />
      <div className="space-y-3 p-5">
        <p className="text-sm font-semibold text-muted">
          Community idea · Your private draft
        </p>
        <h3 className="font-display text-heading text-primary">
          <Link href={`/together/${g.id}`} className="hover:underline">
            {g.title}
          </Link>
        </h3>
        <p className="text-sm text-muted">
          {g.destination} · from {g.departure}
        </p>
        <p className="text-sm text-muted">
          Preferred {g.start} · {g.duration} days
        </p>
        <p className="font-semibold text-primary">
          {npr(g.budgetMinor)} estimated / person
        </p>
        <p className="text-sm text-muted">
          {g.members.length} planning name(s) · up to {g.maxGroup} proposed
          travelers
        </p>
        <p className="text-sm text-muted">
          Not published · Joining unavailable
        </p>
        <Link href={`/together/${g.id}`} className="home-text-link">
          View local trip idea
        </Link>
      </div>
    </article>
  );
}
export function SafetyNote() {
  return (
    <aside
      className="space-y-3 border-t border-border pt-6"
      aria-labelledby="together-safety"
    >
      <h2
        id="together-safety"
        className="font-display text-heading text-primary"
      >
        Good company starts with care.
      </h2>
      <ul className="grid grid-cols-1 gap-3 text-sm leading-relaxed text-muted sm:grid-cols-2">
        <li>
          Future community companion matching is intended for adults only. A
          checkbox is not age or identity verification.
        </li>
        <li>
          No organizer identity checks, real moderation, live messaging or
          traveler protection are active.
        </li>
        <li>
          Keep member details and contact information private. Do not send money
          based on a local planning draft.
        </li>
        <li>
          An organizer must confirm responsibilities, safety, costs and agency
          terms independently before any real trip.
        </li>
      </ul>
    </aside>
  );
}
export function TogetherDetail({
  id,
  workspace = false,
}: {
  id: string;
  workspace?: boolean;
}) {
  const store = useTogether();
  const g = store.data.drafts.find((g) => g.id === id);
  if (!store.ready)
    return (
      <div className="space-y-5">
        <ExperienceHeading
          name="Together"
          title="Your private planning space."
          description="Loading only the drafts saved in this browser."
        />
        <LocalFeedback {...store} />
      </div>
    );
  if (!g)
    return (
      <div className="space-y-5">
        <ExperienceHeading
          name="Together"
          title="This trip is not on this device."
          description="Private drafts are not published or synced. A direct link cannot retrieve another traveler's plan."
        />
        <LocalFeedback {...store} />
        <Link href="/together" className="home-text-link">
          Return to Together
        </Link>
      </div>
    );
  const change = (update: (g: GroupDraft) => GroupDraft) =>
    store.update((p) => ({
      ...p,
      drafts: p.drafts.map((d) => (d.id === id ? update(d) : d)),
    }));
  return (
    <div className="space-y-7">
      <Link href="/together" className="home-text-link">
        ← <T>Your private trip drafts</T>
      </Link>
      <ExperienceHeading
        name="Together"
        title={g.title}
        description={`${g.destination} · from ${g.departure} · ${g.duration} proposed days`}
      >
        <Link
          href={workspace ? `/together/${id}` : `/together/${id}/workspace`}
          className="home-action bg-primary text-white"
        >
          {workspace ? "Trip overview" : "Open planning workspace"}
        </Link>
      </ExperienceHeading>
      <LocalNotice>
        Private local draft. No actual trip publication, joining, member
        approval, quotation or availability. Anyone using this browser can view
        this plan.
      </LocalNotice>
      <LocalFeedback {...store} />
      {workspace ? (
        <GroupWorkspace
          group={g}
          change={change}
          disabled={!!store.error}
          onRemove={() =>
            store.update((p) => ({
              ...p,
              drafts: p.drafts.filter((d) => d.id !== id),
            }))
          }
        />
      ) : (
        <GroupOverview group={g} change={change} disabled={!!store.error} />
      )}
      <SafetyNote />
    </div>
  );
}
function GroupOverview({
  group: g,
  change,
  disabled,
}: {
  group: GroupDraft;
  change: (f: (g: GroupDraft) => GroupDraft) => boolean;
  disabled: boolean;
}) {
  const { t } = useLocale();
  const [share, setShare] = useState(false);
  const [notice, setNotice] = useState("");
  const estimate = groupEstimate(g);
  return (
    <>
      <section className="grid grid-cols-1 gap-6 md:grid-cols-[1.5fr_1fr]">
        <div className="min-w-0 space-y-5">
          <EditorialPhoto
            slug={groupPhoto(g)}
            className="aspect-[3/2] rounded-card"
          />
          <PhotoCredit slug={groupPhoto(g)} />
          <h2 className="font-display text-heading text-primary">
            The trip idea
          </h2>
          <p className="whitespace-pre-wrap leading-relaxed text-muted">
            {g.description}
          </p>
          <h2 className="font-display text-heading text-primary">
            Proposed itinerary
          </h2>
          <p className="whitespace-pre-wrap leading-relaxed text-muted">
            {g.itinerary ||
              "No proposed itinerary recorded. Add planning notes in the private workspace."}
          </p>
          <h2 className="font-display text-heading text-primary">
            Group preferences
          </h2>
          <p className="text-muted">
            {g.preferences || "No additional preferences recorded."}
          </p>
          <p className="text-sm text-muted">
            Interests: {g.interests.join(", ") || "Not specified"}
          </p>
        </div>
        <aside className="h-fit space-y-4 rounded-card border border-border bg-surface p-6 md:sticky md:top-28">
          <p className="text-sm font-semibold text-muted">
            PLANNING ESTIMATE · NOT AN AGENCY OFFER
          </p>
          <p className="font-display text-section text-primary">
            {npr(g.budgetMinor)}
          </p>
          <p className="text-sm text-muted">
            User-entered budget per traveler. No fee breakdown, availability or
            group price is verified.
          </p>
          <dl className="space-y-4 border-y border-border py-5 text-sm">
            <div>
              <dt className="font-semibold text-primary">Preferred dates</dt>
              <dd className="mt-1 text-muted">
                {g.start} · {g.duration} proposed days
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-primary">Organizer</dt>
              <dd className="mt-1 text-muted">
                You · local draft creator. Identity verification unavailable.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-primary">Planning size</dt>
              <dd className="mt-1 text-muted">
                {g.members.length} local name(s), maximum {g.maxGroup}.{" "}
                {estimate.remainingDraftPlaces} unassigned draft places; not
                live seats.
              </dd>
            </div>
          </dl>
          <Link
            href={`/together/create?edit=${g.id}`}
            className="home-text-link"
          >
            Edit trip draft
          </Link>
          <p className="text-sm text-muted">
            Request to join: unavailable. This plan has not been published.
          </p>
          <button
            className="home-text-link"
            aria-expanded={share}
            onClick={() => setShare(!share)}
          >
            Review shareable planning summary
          </button>
          {share && (
            <div className="space-y-3 rounded-control bg-home-inset p-4">
              <p className="text-sm text-muted">
                Only this summary will be copied. Member names, notes, requests
                and the private draft URL are excluded. Review it before
                sharing.
              </p>
              <pre className="whitespace-pre-wrap font-sans text-sm">
                {groupPlanningText(g)}
              </pre>
              <Button
                variant="secondary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(groupPlanningText(g));
                    setNotice(
                      "Planning summary copied. No trip was published.",
                    );
                  } catch {
                    setNotice("Copy unavailable. Select the summary manually.");
                  }
                }}
              >
                Copy planning summary
              </Button>
            </div>
          )}
          <p role="status" className="text-sm text-primary">
            {notice}
          </p>
        </aside>
      </section>
      <section className="space-y-4 rounded-card border border-border bg-home-inset p-6">
        <h2 className="font-display text-heading text-primary">
          Join request · local interface demonstration
        </h2>
        <p className="text-sm text-muted">
          Explore request states for this private draft. No real person,
          invitation or membership is created.
        </p>
        <label className="block max-w-lg text-sm font-semibold">
          <T>Simulated request status</T>
          <select
            className="home-planning-input"
            value={g.request}
            aria-label={t("Simulated request status")}
            disabled={disabled}
            onChange={(e) =>
              change((p) => ({
                ...p,
                request: e.target.value as GroupDraft["request"],
              }))
            }
          >
            {requestStatuses.map((s) => (
              <option key={s} value={s}>
                {s} · local demonstration
              </option>
            ))}
          </select>
        </label>
        <p role="status" className="text-sm text-primary">
          Current demonstration: {g.request}.{" "}
          {g.request === "accepted"
            ? "Acceptance here does not create a membership or add a traveler."
            : g.request === "pending"
              ? "No real organizer was notified."
              : g.request === "withdrawn"
                ? "No real request was sent or withdrawn."
                : "No hosted request exists."}
        </p>
      </section>
      <section className="space-y-3">
        <h2 className="font-display text-heading text-primary">
          Safety controls · draft only
        </h2>
        <p className="text-sm text-muted">
          Report and block actions need a moderated backend. You can record a
          private reminder; no report is submitted and no real user is blocked.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="secondary"
            disabled={disabled}
            onClick={() => change((p) => ({ ...p, safetyDraft: "report" }))}
          >
            Save report reminder
          </Button>
          <Button
            variant="secondary"
            disabled={disabled}
            onClick={() => change((p) => ({ ...p, safetyDraft: "block" }))}
          >
            Save block reminder
          </Button>
          <Button
            variant="secondary"
            disabled={disabled}
            onClick={() => change((p) => ({ ...p, safetyDraft: "none" }))}
          >
            Clear safety reminder
          </Button>
        </div>
        <p role="status" className="text-sm text-muted">
          Local safety reminder: {g.safetyDraft}.
        </p>
      </section>
    </>
  );
}
// Workspace presentation is separate from storage and has no messaging, payments,
// live package voting or inquiry endpoint.
import { GroupWorkspace } from "./together-workspace";
