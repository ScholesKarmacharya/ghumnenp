"use client";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { T, useLocale } from "@/components/discovery/locale";
import { nepalToday, moneyFromNpr } from "@/features/search/query";
import { districts, districtById } from "@/features/experiences/districts";
import {
  groupDraftSchema,
  groupInterests,
  canReviewDraft,
  type GroupDraft,
} from "@/features/experiences/together";
import { useTogether, npr } from "./together";
import { ExperienceHeading, LocalNotice, LocalFeedback } from "./shared";
export function TogetherForm({ id }: { id?: string }) {
  const store = useTogether();
  const existing = store.data.drafts.find((g) => g.id === id);
  return (
    <div className="space-y-7">
      <Link href="/together" className="home-text-link">
        ← Together
      </Link>
      <ExperienceHeading
        name="Together"
        title={
          id
            ? "Refine the journey you have in mind."
            : "A shared journey starts with you."
        }
        description="Create a private trip idea in three short steps. Review before saving; nothing is published."
      />
      <LocalNotice />
      <LocalFeedback {...store} />
      {!store.ready ? (
        <p>Preparing your local draft…</p>
      ) : id && !existing ? (
        <p role="alert">This draft is not on this device.</p>
      ) : (
        <TripDraftEditor
          key={id ?? "new"}
          existing={existing}
          disabled={!!store.error}
          save={(g) =>
            store.update((p) => ({
              ...p,
              drafts: existing
                ? p.drafts.map((d) => (d.id === g.id ? g : d))
                : [...p.drafts, g],
            }))
          }
        />
      )}
    </div>
  );
}
function TripDraftEditor({
  existing,
  disabled,
  save,
}: {
  existing?: GroupDraft;
  disabled: boolean;
  save: (g: GroupDraft) => boolean;
}) {
  const { t } = useLocale();
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [review, setReview] = useState<GroupDraft | null>(null);
  const [saved, setSaved] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const identifier = useRef(existing?.id ?? crypto.randomUUID());
  function go(n: number) {
    setStep(n);
    requestAnimationFrame(() => heading.current?.focus());
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saved) return;
    const f = new FormData(e.currentTarget);
    const data = {
      ...existing,
      id: identifier.current,
      title: f.get("title"),
      destination: f.get("destination"),
      district: f.get("district"),
      departure: f.get("departure"),
      start: f.get("start"),
      duration: Number(f.get("duration")),
      budgetMinor: moneyFromNpr(String(f.get("budget") ?? "")) ?? -1,
      maxGroup: Number(f.get("maxGroup")),
      interests: f.getAll("interests"),
      description: f.get("description"),
      preferences: f.get("preferences"),
      adultsOnly: f.get("adultsOnly") === "on",
      updatedAt: new Date().toISOString(),
      itinerary: existing?.itinerary ?? "",
      requirements: existing?.requirements ?? "",
      members: existing?.members ?? ["You · draft organizer"],
      shortlist: existing?.shortlist ?? [],
      vote: existing?.vote ?? "",
      expenses: existing?.expenses ?? [],
      request: existing?.request ?? "unavailable",
      safetyDraft: existing?.safetyDraft ?? "none",
      packages: existing?.packages ?? [],
      packageVote: existing?.packageVote ?? "",
    };
    const result = groupDraftSchema.safeParse(data);
    if (!result.success) {
      setErrors(result.error.flatten().fieldErrors);
      const first = String(result.error.issues[0]?.path[0]);
      go(
        [
          "title",
          "district",
          "destination",
          "departure",
          "start",
          "duration",
        ].includes(first)
          ? 0
          : 1,
      );
      return;
    }
    if (!canReviewDraft(result.data.start)) {
      setErrors({
        start: ["Choose today or a future date for a new planning draft."],
      });
      go(0);
      return;
    }
    setErrors({});
    setReview(result.data);
    go(2);
  }
  const err = (name: string) =>
    errors[name] && (
      <p
        role="alert"
        id={`group-error-${name}`}
        className="mt-2 text-sm text-danger"
      >
        {errors[name][0]}
      </p>
    );
  const attrs = (name: string) => ({
    "aria-invalid": !!errors[name] || undefined,
    "aria-describedby": errors[name] ? `group-error-${name}` : undefined,
  });
  return (
    <form
      data-device-local-form
      onSubmit={submit}
      className="max-w-4xl rounded-card border border-border bg-surface v4-panel p-5 sm:p-8"
    >
      <p className="text-sm font-semibold text-muted">
        STEP {step + 1} OF 3 · PRIVATE DRAFT
      </p>
      <h2
        ref={heading}
        tabIndex={-1}
        className="mt-3 mb-6 font-display text-heading text-primary focus:outline-none"
      >
        {
          [
            "Choose the journey",
            "Shape your group",
            "Review, then save privately",
          ][step]
        }
      </h2>
      <fieldset disabled={disabled || saved}>
        <div hidden={step !== 0} className="space-y-5">
          <label className="block text-sm font-semibold">
            <T>Trip title</T>
            <input
              name="title"
              maxLength={100}
              minLength={3}
              required={step === 0}
              className="home-planning-input"
              defaultValue={existing?.title}
              {...attrs("title")}
            />
            {err("title")}
          </label>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <label className="text-sm font-semibold">
              <T>Destination</T>
              <input
                name="destination"
                maxLength={100}
                minLength={2}
                required={step === 0}
                className="home-planning-input"
                defaultValue={existing?.destination}
                {...attrs("destination")}
              />
              {err("destination")}
            </label>
            <label className="text-sm font-semibold">
              <T>District</T>
              <select
                name="district"
                aria-label={t("District")}
                className="home-planning-input"
                required={step === 0}
                defaultValue={existing?.district ?? ""}
                {...attrs("district")}
              >
                <option value="">Choose a district</option>
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              {err("district")}
            </label>
            <label className="text-sm font-semibold">
              <T>Departure city</T>
              <input
                name="departure"
                maxLength={80}
                minLength={2}
                required={step === 0}
                className="home-planning-input"
                defaultValue={existing?.departure}
                {...attrs("departure")}
              />
              {err("departure")}
            </label>
            <label className="text-sm font-semibold">
              <T>Preferred start date</T>
              <input
                type="date"
                name="start"
                min={nepalToday()}
                required={step === 0}
                className="home-planning-input"
                defaultValue={existing?.start}
                {...attrs("start")}
              />
              {err("start")}
            </label>
            <label className="text-sm font-semibold">
              <T>Duration in days</T>
              <input
                type="number"
                name="duration"
                min={1}
                max={60}
                required={step === 0}
                className="home-planning-input"
                defaultValue={existing?.duration ?? 3}
                {...attrs("duration")}
              />
              {err("duration")}
            </label>
          </div>
          <Button
            onClick={(e) => {
              const form = e.currentTarget.form;
              if (form?.reportValidity()) go(1);
            }}
          >
            Continue to group preferences
          </Button>
        </div>
        <div hidden={step !== 1} className="space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <label className="text-sm font-semibold">
              Estimated budget per traveler (NPR)
              <input
                name="budget"
                type="number"
                min={0}
                max={1000000}
                step="0.01"
                required={step === 1}
                className="home-planning-input"
                defaultValue={existing ? existing.budgetMinor / 100 : ""}
                {...attrs("budgetMinor")}
              />
              {err("budgetMinor")}
            </label>
            <label className="text-sm font-semibold">
              Maximum proposed group size
              <input
                name="maxGroup"
                type="number"
                min={Math.max(2, existing?.members.length ?? 2)}
                max={20}
                required={step === 1}
                className="home-planning-input"
                defaultValue={existing?.maxGroup ?? 4}
                {...attrs("maxGroup")}
              />
              {err("maxGroup")}
            </label>
          </div>
          <p className="text-sm text-muted">
            A planning estimate only. This is not an agency price or confirmed
            group availability.
          </p>
          <fieldset>
            <legend className="text-sm font-semibold">
              <T>Travel interests</T>
            </legend>
            <div className="mt-3 flex flex-wrap gap-3">
              {groupInterests.map((i) => (
                <label
                  key={i}
                  className="inline-flex min-h-control items-center gap-2 rounded-control border border-border px-3 text-sm"
                >
                  <input
                    type="checkbox"
                    name="interests"
                    value={i}
                    defaultChecked={existing?.interests.includes(i)}
                  />
                  {i}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block text-sm font-semibold">
            <T>Short description</T>
            <textarea
              name="description"
              aria-label={t("Short description")}
              rows={4}
              minLength={10}
              maxLength={1000}
              required={step === 1}
              className="home-planning-input"
              defaultValue={existing?.description}
              {...attrs("description")}
            />
            {err("description")}
          </label>
          <label className="block text-sm font-semibold">
            <T>Group preferences</T>
            <textarea
              name="preferences"
              aria-label={t("Group preferences")}
              rows={3}
              maxLength={500}
              className="home-planning-input"
              defaultValue={existing?.preferences}
              {...attrs("preferences")}
            />
            {err("preferences")}
          </label>
          <p className="text-sm text-muted">
            Do not include phone numbers, email addresses, identity documents or
            other people&apos;s private information.
          </p>
          <label className="flex min-h-control items-start gap-3 text-sm leading-relaxed">
            <input
              className="mt-1 shrink-0"
              name="adultsOnly"
              type="checkbox"
              required={step === 1}
              defaultChecked={existing?.adultsOnly}
            />
            <span>
              I understand future community matching is for adults (18+) only,
              and this local checkbox does not verify anyone&apos;s age or
              identity.
            </span>
          </label>
          {err("adultsOnly")}
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => go(0)}>
              Back to journey
            </Button>
            <Button type="submit">Review private draft</Button>
          </div>
        </div>
        {step === 2 && review && (
          <div className="space-y-5">
            <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {[
                ["Trip", review.title],
                [
                  "Destination",
                  `${review.destination} · ${districtById(review.district)?.name}`,
                ],
                ["From", review.departure],
                [
                  "Preferred dates",
                  `${review.start} · ${review.duration} days`,
                ],
                ["Estimated per traveler", npr(review.budgetMinor)],
                ["Proposed group", `Up to ${review.maxGroup} adults`],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="mt-1 font-semibold text-primary">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="whitespace-pre-wrap text-muted">
              {review.description}
            </p>
            <LocalNotice>
              No publishing takes place. The plan and its private workspace will
              be stored only in this browser.
            </LocalNotice>
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" onClick={() => go(1)}>
                Edit preferences
              </Button>
              <Button
                onClick={() => {
                  if (save(review)) setSaved(true);
                }}
              >
                Save private trip draft
              </Button>
            </div>
          </div>
        )}
      </fieldset>
      {saved && review && (
        <div
          role="status"
          className="mt-6 space-y-3 rounded-control bg-home-inset p-5"
        >
          <p className="font-semibold text-primary">
            Trip draft saved on this device. Nothing was published.
          </p>
          <Link className="home-text-link" href={`/together/${review.id}`}>
            Open your trip draft
          </Link>
        </div>
      )}
      <noscript>
        <p>No draft can be saved without JavaScript.</p>
      </noscript>
    </form>
  );
}
