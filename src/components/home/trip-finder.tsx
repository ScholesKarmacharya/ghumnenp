"use client";
import { T, useLocale } from "@/components/discovery/locale";
import Link from "next/link";
import {
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  buildTripBrief,
  summarizeTripPreferences,
  hubs,
  seasons,
  durations,
  budgets,
  type PlannerPreferences,
} from "@/features/home/planning";
import {
  plannerSteps,
  additionalPlannerFields,
} from "@/features/home/guided-planning";
import { tripBriefSearchHref } from "@/features/search/query";
import { useHydrated } from "@/components/ui/use-hydrated";
import { Icon } from "./icon";
import { BriefShare } from "@/components/discovery/share-tools";
import { SavePlan } from "@/components/discovery/planning-space";
import { SectionHeading } from "./section-heading";

function RadioChoices({
  name,
  options,
  initial,
}: {
  name: string;
  options: readonly string[];
  initial: string;
}) {
  return (
    <div className="grid gap-2 min-[390px]:grid-cols-2 sm:grid-cols-4">
      {options.map((value) => (
        <label key={value} className="home-choice">
          <span className="text-sm font-semibold">{value}</span>
          <input
            type="radio"
            name={name}
            value={value}
            defaultChecked={initial === value}
            className="size-4 shrink-0 accent-primary"
          />
        </label>
      ))}
    </div>
  );
}

export function TripFinder({ search }: { search: PlannerPreferences }) {
  const ready = useHydrated();
  const { t, locale } = useLocale();
  const [step, setStep] = useState(0);
  // Server-rendered fields are usable before hydration. If someone is already
  // editing one, retain the full form instead of hiding their focused control.
  const [earlyEditing] = useState(
    () =>
      typeof document !== "undefined" &&
      Boolean(document.activeElement?.closest("[data-trip-planner]")),
  );
  const [expanded, setExpanded] = useState<boolean | null>(null);
  const all = ready && (expanded ?? earlyEditing);
  const [brief, setBrief] = useState("");
  const [packageHref, setPackageHref] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [summary, setSummary] = useState(
    `${search.hub} · ${search.travelers} ${search.travelers === 1 ? "traveler" : "travelers"} · ${search.duration} · ${search.budget} · ${search.season} · ${search.interests.join(", ") || "Open to suggestions"}`,
  );
  const form = useRef<HTMLFormElement>(null);
  const focusNext = useRef<string | null>(null);
  useLayoutEffect(() => {
    const id = focusNext.current;
    focusNext.current = null;
    if (id) document.getElementById(id)?.focus();
  }, [step, all, errors]);
  function move(next: number) {
    if (!form.current) return;
    const data = new FormData(form.current);
    const additional = additionalPlannerFields(data);
    const count = Number(data.get("travelers"));
    const e = { ...additional.errors };
    if (!Number.isInteger(count) || count < 1 || count > 10000)
      e.travelers = "Enter a whole number of travelers from 1 to 10,000.";
    const relevant = Object.entries(e).filter(
      ([key]) =>
        all ||
        next === 5 ||
        (step === 1 && key === "customHub") ||
        (step === 2 && ["startsOn", "endsOn"].includes(key)) ||
        (step === 3 && key === "customBudget") ||
        (step === 4 && key === "travelers"),
    );
    if (next > step && relevant.length) {
      setErrors(Object.fromEntries(relevant));
      focusNext.current = `finder-${relevant[0]![0]}`;
      return;
    }
    setErrors({});
    focusNext.current = `finder-step-title-${next}`;
    setStep(next);
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!all && step < 5) {
      move(step + 1);
      return;
    }
    const data = new FormData(event.currentTarget);
    const extra = additionalPlannerFields(data);
    const count = Number(data.get("travelers"));
    if (!Number.isInteger(count) || count < 1 || count > 10000)
      extra.errors.travelers =
        "Enter a whole number of travelers from 1 to 10,000.";
    if (Object.keys(extra.errors).length) {
      const key = Object.keys(extra.errors)[0]!;
      setErrors(extra.errors);
      setExpanded(true);
      focusNext.current = `finder-${key}`;
      return;
    }
    setErrors({});
    const base = buildTripBrief(data)
      .split("\n")
      .filter(
        (line) =>
          !(
            extra.customBudget &&
            line.startsWith("Total group budget preference:")
          ),
      )
      .join("\n");
    setBrief(base + "\n\n" + extra.lines.join("\n"));
    setPackageHref(tripBriefSearchHref(data));
  }
  function panel(index: number, children: ReactNode) {
    return (
      <fieldset
        hidden={ready && !all && step !== index}
        className="min-w-0 space-y-4"
      >
        <legend
          id={`finder-step-title-${index}`}
          tabIndex={-1}
          className="mb-4 w-full rounded-sm text-lg font-semibold text-primary"
        >
          <span className="mr-3 inline-flex size-8 items-center justify-center rounded-full bg-primary text-sm text-white">
            {index + 1}
          </span>
          {t(plannerSteps[index]!)}
        </legend>
        {children}
      </fieldset>
    );
  }
  function fieldError(name: string) {
    return errors[name] ? (
      <p
        id={`finder-${name}-error`}
        role="alert"
        className="mt-2 text-sm text-danger"
      >
        {errors[name]}
      </p>
    ) : null;
  }
  return (
    <section
      id="trip-finder"
      aria-labelledby="finder-title"
      className="home-container py-14 sm:py-20"
    >
      <div
        data-finder-panel
        className="home-finder-panel rounded-card border border-border bg-surface p-5 sm:p-8 lg:p-12"
      >
        <SectionHeading
          id="finder-title"
          eyebrow="Your journey, considered"
          title="Not sure where to go?"
          description="Take a few small steps toward a personal Nepal trip brief. Choose what matters to you; leave the rest open."
        />
        <p className="mt-3 text-sm text-muted">
          A personal plan, not a booking, quote or live agency match. Your
          answers stay in this tab unless you download or explicitly share the
          brief.
        </p>
        <div className="my-6 flex flex-wrap items-center justify-between gap-3 border-y border-border py-3">
          <p role="status" className="text-sm font-semibold text-primary">
            {all
              ? locale === "ne"
                ? "सबै चाहना"
                : "All preferences"
              : locale === "ne"
                ? `चरण ${step + 1} / ${plannerSteps.length} · ${t(plannerSteps[step]!)}`
                : `Step ${step + 1} of ${plannerSteps.length} · ${plannerSteps[step]}`}
          </p>
          <button
            type="button"
            className="home-text-link"
            disabled={!ready}
            aria-pressed={all}
            onClick={() => {
              focusNext.current = `finder-step-title-${step}`;
              setExpanded(!all);
            }}
          >
            {t(all ? "Use guided steps" : "Show all preferences")}
          </button>
        </div>
        {!all && (
          <progress
            className="mb-6 h-2 w-full accent-primary"
            max={6}
            value={step + 1}
            aria-label="Trip brief progress"
          />
        )}
        <form
          ref={form}
          data-trip-planner
          onSubmit={submit}
          noValidate
          onChange={(e) => {
            setBrief("");
            setPackageHref("");
            setSummary(summarizeTripPreferences(new FormData(e.currentTarget)));
            const changed = e.target;
            if (
              changed instanceof HTMLInputElement ||
              changed instanceof HTMLSelectElement
            ) {
              const data = new FormData(e.currentTarget);
              const current = additionalPlannerFields(data).errors;
              const count = Number(data.get("travelers"));
              if (!Number.isInteger(count) || count < 1 || count > 10000)
                current.travelers =
                  "Enter a whole number of travelers from 1 to 10,000.";
              setErrors((previous) => {
                if (!Object.hasOwn(previous, changed.name)) return previous;
                const next = { ...previous };
                if (current[changed.name])
                  next[changed.name] = current[changed.name]!;
                else delete next[changed.name];
                return next;
              });
            }
          }}
          className="space-y-6"
          aria-label="Smart Trip Finder"
        >
          {panel(
            0,
            <>
              <p className="text-sm text-muted">
                Choose any that appeal to you, or leave everything open for
                recommendations.
              </p>
              <div className="grid gap-2 min-[390px]:grid-cols-2 sm:grid-cols-3">
                {[
                  ["Trekking", "High-altitude trekking"],
                  ["Wildlife", "Wildlife & jungles"],
                  ["Monasteries", "Spirituality & monasteries"],
                  ["Heritage", "Heritage architecture"],
                  ["Wellness", "Nature, relaxation & wellness"],
                  ["Rivers", "Adventure & rivers"],
                ].map(([value, label]) => (
                  <label key={value} className="home-choice justify-start">
                    <input
                      name="interests"
                      type="checkbox"
                      value={value}
                      defaultChecked={search.interests.includes(value!)}
                      className="size-4 shrink-0 accent-primary"
                    />
                    <span className="text-sm">
                      <T>{label!}</T>
                    </span>
                  </label>
                ))}
              </div>
            </>,
          )}
          {panel(
            1,
            <>
              <RadioChoices name="hub" initial={search.hub} options={hubs} />
              <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                <label
                  htmlFor="finder-destination"
                  className="text-sm font-medium"
                >
                  <T>{"Destination idea (optional)"}</T>
                  <input
                    id="finder-destination"
                    name="destination"
                    type="text"
                    maxLength={100}
                    defaultValue={search.q}
                    placeholder="Open to ideas"
                    className="home-planning-input"
                  />
                </label>
                <label htmlFor="finder-season" className="text-sm font-medium">
                  Preferred season
                  <select
                    id="finder-season"
                    name="season"
                    defaultValue={search.season}
                    className="home-planning-input"
                  >
                    {seasons.map((s) => (
                      <option key={s} value={s}>
                        <T>{s}</T>
                      </option>
                    ))}
                  </select>
                </label>
                <label
                  htmlFor="finder-customHub"
                  className="text-sm font-medium sm:col-span-2"
                >
                  Custom departure note (optional, brief only)
                  <input
                    id="finder-customHub"
                    name="customHub"
                    maxLength={100}
                    className="home-planning-input"
                    aria-invalid={Boolean(errors.customHub)}
                    aria-describedby={
                      errors.customHub ? "finder-customHub-error" : undefined
                    }
                  />
                  {fieldError("customHub")}
                </label>
              </div>
            </>,
          )}
          {panel(
            2,
            <>
              <RadioChoices
                name="duration"
                initial={search.duration}
                options={[durations[4], ...durations.slice(0, 4)]}
              />
              <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  ["startsOn", "Requested departure"],
                  ["endsOn", "Requested return"],
                ].map(([name, label]) => (
                  <label
                    key={name}
                    htmlFor={`finder-${name}`}
                    className="text-sm font-medium"
                  >
                    <T>{label!}</T>
                    <input
                      id={`finder-${name}`}
                      name={name}
                      type="date"
                      className="home-planning-input"
                      aria-invalid={Boolean(errors[name!])}
                      aria-describedby={
                        errors[name!] ? `finder-${name}-error` : undefined
                      }
                    />
                    {fieldError(name!)}
                  </label>
                ))}
              </div>
              <p className="text-sm text-muted">
                Leave dates blank for flexible travel. These preferences do not
                confirm a departure.
              </p>
            </>,
          )}
          {panel(
            3,
            <>
              <RadioChoices
                name="budget"
                initial={search.budget}
                options={[
                  budgets[4],
                  budgets[5],
                  budgets[6],
                  budgets[0],
                  budgets[1],
                  budgets[7],
                  budgets[2],
                  budgets[3],
                ]}
              />
              <label
                htmlFor="finder-customBudget"
                className="block max-w-md text-sm font-medium"
              >
                Custom maximum group budget (NPR, optional)
                <input
                  id="finder-customBudget"
                  name="customBudget"
                  inputMode="decimal"
                  maxLength={17}
                  className="home-planning-input"
                  aria-invalid={Boolean(errors.customBudget)}
                  aria-describedby={
                    errors.customBudget
                      ? "finder-customBudget-error finder-customBudget-help"
                      : "finder-customBudget-help"
                  }
                />
                {fieldError("customBudget")}
              </label>
              <p id="finder-customBudget-help" className="text-sm text-muted">
                A custom maximum replaces the preset range for package
                discovery. All budgets are preferences for the entire group, not
                price estimates.
              </p>
            </>,
          )}
          {panel(
            4,
            <>
              <label
                htmlFor="finder-groupType"
                className="block max-w-md text-sm font-medium"
              >
                Who is traveling?
                <select
                  id="finder-groupType"
                  name="groupType"
                  className="home-planning-input"
                >
                  <option value="">Choose if helpful</option>
                  {["Solo", "Couple", "Family", "Friends", "Group"].map((g) => (
                    <option key={g} value={g}>
                      <T>{g}</T>
                    </option>
                  ))}
                </select>
              </label>
              <label
                htmlFor="finder-travelers"
                className="block max-w-md text-sm font-medium"
              >
                <T>{"Number of travelers"}</T>
                <input
                  id="finder-travelers"
                  name="travelers"
                  type="number"
                  min={1}
                  max={10000}
                  required
                  onInvalid={() =>
                    setErrors((e) => ({
                      ...e,
                      travelers:
                        "Enter a whole number of travelers from 1 to 10,000.",
                    }))
                  }
                  defaultValue={search.travelers}
                  className="home-planning-input"
                  aria-invalid={Boolean(errors.travelers)}
                  aria-describedby={
                    errors.travelers ? "finder-travelers-error" : undefined
                  }
                />
                {fieldError("travelers")}
              </label>
              <p className="text-sm text-muted">
                The actual traveler count is used for discovery. Selecting
                “Family” does not guarantee package suitability.
              </p>
            </>,
          )}
          {panel(
            5,
            <div className="space-y-4 rounded-control border border-border border-l-4 border-l-primary bg-home-inset p-4">
              <h3 className="font-semibold text-primary">
                <T>{"Your preferences"}</T>
              </h3>
              <output
                className="block text-sm leading-relaxed"
                aria-live="polite"
                aria-atomic="true"
              >
                {summary}
              </output>
              <p className="text-sm text-muted">
                Review dates and custom notes below in the generated brief. You
                can go back or choose “Show all preferences” to edit without
                losing answers.
              </p>
              <button
                type="submit"
                disabled={!ready}
                className="home-action bg-primary text-white"
              >
                <T>{"Create my trip brief"}</T>
                <Icon name="arrow" />
              </button>
            </div>,
          )}
          {!all && (
            <div className="flex flex-wrap justify-between gap-3 border-t border-border pt-5">
              <button
                type="button"
                onClick={() => move(step - 1)}
                disabled={!ready || step === 0}
                className="home-action border border-border-strong text-primary disabled:opacity-50"
              >
                Previous
              </button>
              {step < 5 && (
                <button
                  type="submit"
                  disabled={!ready}
                  className="home-action bg-primary text-white"
                >
                  Continue
                  <Icon name="arrow" />
                </button>
              )}
            </div>
          )}
          {brief && (
            <div
              className="home-brief-result rounded-card border border-border bg-home-inset p-5 sm:p-6"
              role="status"
            >
              <h3 className="font-display text-xl font-semibold">
                Your journey, taking shape.
              </h3>
              <p className="mt-2 text-sm text-muted">
                Your brief is ready. It has not been sent to an agency or saved
                to an account.
              </p>
              <pre className="mt-4 font-sans text-sm leading-relaxed whitespace-pre-wrap break-words">
                {brief}
              </pre>
              <a
                href={`data:text/plain;charset=utf-8,${encodeURIComponent(brief)}`}
                download="ghumne-trip-brief.txt"
                className="home-text-link mt-4"
              >
                <Icon name="download" />
                Download your trip brief
              </a>
              <Link href={packageHref} className="home-text-link mt-3 flex">
                Browse packages with these preferences
                <Icon name="arrow" />
              </Link>
              <BriefShare brief={brief} />
              <SavePlan brief={brief} />
            </div>
          )}
          <noscript>
            <p className="text-sm text-muted">
              Enable JavaScript to create a brief on this device.{" "}
              <a className="underline" href="/packages">
                Package discovery
              </a>{" "}
              also works without this wizard.
            </p>
          </noscript>
        </form>
      </div>
    </section>
  );
}
