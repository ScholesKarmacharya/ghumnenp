"use client";

import { T } from "@/components/discovery/locale";
import { useId, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { interests, packageTypes } from "@/features/search/query";
import {
  filterResetHelp,
  type FilterField,
} from "@/features/search/filter-form";
import { searchBase } from "@/features/packages/paths";
import { ClearFiltersAction, useMarketplace } from "./marketplace-navigation";

export function SearchControls() {
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const {
    search,
    demo,
    draft,
    errors,
    pending,
    updateField,
    updateInterest,
    applyFilters,
    filtersOpen: open,
    setFiltersOpen: setOpen,
  } = useMarketplace();
  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  const activeFilterCount =
    (search.destination ? 1 : 0) +
    (search.departure ? 1 : 0) +
    (search.travelers !== 2 ? 1 : 0) +
    (search.minBudget ? 1 : 0) +
    (search.maxBudget ? 1 : 0) +
    (search.minDays ? 1 : 0) +
    (search.maxDays ? 1 : 0) +
    (search.startsOn ? 1 : 0) +
    (search.endsOn ? 1 : 0) +
    search.interests.length +
    (search.type ? 1 : 0) +
    (search.availability !== "any" ? 1 : 0) +
    (search.sort !== "relevance" ? 1 : 0);
  function field(
    name: FilterField,
    label: string,
    extra: {
      type?: "text" | "number" | "date";
      min?: number;
      max?: number;
      step?: string;
      placeholder?: string;
      required?: boolean;
      maxLength?: number;
    } = {},
  ) {
    return (
      <Input
        id={`${id}-${name}`}
        name={name}
        label={label}
        value={draft[name]}
        error={errors[name]}
        onChange={(event) => updateField(name, event.currentTarget.value)}
        {...extra}
      />
    );
  }
  return (
    <aside aria-label="Search filters" className="min-w-0">
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="home-action mb-4 w-full border border-border-strong bg-surface text-primary lg:hidden"
      >
        <T>{"Filters and dates"}</T>
        {activeFilterCount > 0 && (
          <span className="inline-flex min-w-6 items-center justify-center rounded-pill bg-primary px-1.5 py-0.5 text-xs font-bold text-white">
            {activeFilterCount}
            <span className="sr-only">active filters</span>
          </span>
        )}
        {open ? "−" : "+"}
      </button>
      <form
        id={id}
        action={searchBase(demo)}
        method="get"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          applyFilters(event.currentTarget);
        }}
        onKeyDown={(event) => {
          if (
            event.key === "Escape" &&
            window.matchMedia("(max-width: 63.999rem)").matches
          ) {
            event.preventDefault();
            close();
          }
        }}
        aria-label="Refine package search"
        aria-busy={pending}
        className={`${open ? "block" : "hidden lg:block"} space-y-5 rounded-card border border-border bg-surface p-4 shadow-card sm:p-5 lg:sticky lg:top-28`}
      >
        <div className="space-y-1">
          <h2 className="font-display text-2xl text-primary">
            <T>{"Shape your journey"}</T>
          </h2>
          <p className="text-sm text-muted">
            <T>{"Choose what matters to your group."}</T>
          </p>
        </div>
        <div className="sticky top-24 z-20 grid grid-cols-2 gap-2 border-b border-border bg-white py-3 lg:static">
          <button
            type="submit"
            disabled={pending}
            className="home-action bg-primary px-2 py-2 text-white disabled:cursor-wait disabled:opacity-70"
          >
            {pending ? "Updating…" : "Apply filters"}
          </button>
          <ClearFiltersAction className="home-action border border-border-strong bg-white px-2 py-2 text-primary" />
        </div>
        <details className="text-sm leading-relaxed text-muted">
          <summary className="flex min-h-control cursor-pointer items-center font-medium text-primary underline underline-offset-4">
            About clearing filters
          </summary>
          <p
            id={`${id}-reset-help`}
            className="text-sm leading-relaxed text-muted"
          >
            {filterResetHelp}
          </p>
        </details>
        {Object.keys(errors).length > 0 && (
          <div
            role="alert"
            className="space-y-2 rounded-control border border-danger bg-danger-surface p-3 text-sm"
          >
            <p className="font-semibold text-danger">
              <T>{"Check your search preferences"}</T>
            </p>
            <ul className="space-y-2">
              {Object.entries(errors).map(([name, message]) => (
                <li key={name}>
                  <a
                    href={`#${id}-${name}`}
                    className="inline-flex min-h-control items-center underline underline-offset-4"
                    onClick={(event) => {
                      event.preventDefault();
                      (
                        document.getElementById(`${id}-${name}`) ??
                        document.getElementById("package-results-title")
                      )?.focus();
                    }}
                  >
                    {message}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <fieldset
          disabled={pending}
          className="min-w-0 space-y-5 disabled:opacity-70"
        >
          <legend className="sr-only">Package preferences</legend>
          <div className="grid min-w-0 grid-cols-1 gap-4 border-b border-border pb-5 sm:grid-cols-3 lg:grid-cols-1">
            <h3 className="text-sm font-semibold text-primary sm:col-span-3 lg:col-span-1">
              Your trip
            </h3>
            {field("destination", "Destination", {
              maxLength: 100,
              placeholder: "Mustang, Pokhara…",
            })}
            {field("departure", "Departure city", {
              maxLength: 100,
              placeholder: "Any departure city",
            })}
            {field("travelers", "Number of travelers", {
              type: "number",
              min: 1,
              max: 10000,
              required: true,
            })}
          </div>
          <fieldset className="min-w-0 border-b border-border pb-5">
            <legend className="mb-3 text-sm font-semibold text-primary">
              Total group budget · NPR
            </legend>
            <div className="grid min-w-0 grid-cols-2 gap-3">
              {field("minBudget", "Minimum budget", {
                type: "number",
                min: 0,
                step: "0.01",
              })}
              {field("maxBudget", "Maximum budget", {
                type: "number",
                min: 0,
                step: "0.01",
              })}
            </div>
          </fieldset>
          <fieldset className="min-w-0 border-b border-border pb-5">
            <legend className="mb-3 text-sm font-semibold text-primary">
              Trip duration
            </legend>
            <div className="grid min-w-0 grid-cols-2 gap-3">
              {field("minDays", "Minimum days", {
                type: "number",
                min: 1,
                max: 365,
              })}
              {field("maxDays", "Maximum days", {
                type: "number",
                min: 1,
                max: 365,
              })}
            </div>
          </fieldset>
          <div className="min-w-0 space-y-4 border-b border-border pb-5">
            <h3 className="text-sm font-semibold text-primary">Travel dates</h3>
            <div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {field("startsOn", "Departure date", { type: "date" })}
              {field("endsOn", "Return date (optional)", { type: "date" })}
            </div>
            <p className="text-sm text-muted">
              Return date means the final day of the package. Season remains a
              preference, not an availability check.
            </p>
          </div>
          <fieldset
            id={`${id}-interests`}
            tabIndex={-1}
            aria-invalid={errors.interests ? true : undefined}
            aria-describedby={
              errors.interests ? `${id}-interests-error` : undefined
            }
            className="min-w-0 border-b border-border pb-5"
          >
            <legend className="mb-2 text-sm font-semibold text-primary">
              <T>{"Travel interests"}</T>
            </legend>
            <p className="mb-2 text-sm text-muted">
              Packages may match any selected interest.
            </p>
            <div className="grid grid-cols-1 gap-1 min-[360px]:grid-cols-2 lg:grid-cols-1">
              {interests.map((interest) => (
                <label
                  key={interest}
                  className="home-choice justify-start gap-2 px-2 py-2 text-sm capitalize"
                >
                  <input
                    name="interests"
                    type="checkbox"
                    value={interest}
                    checked={draft.interests.includes(interest)}
                    onChange={(event) =>
                      updateInterest(interest, event.currentTarget.checked)
                    }
                    className="size-4 shrink-0 accent-primary"
                  />
                  <span>{interest}</span>
                </label>
              ))}
            </div>
            {errors.interests && (
              <p
                id={`${id}-interests-error`}
                className="mt-2 text-sm text-danger"
              >
                {errors.interests}
              </p>
            )}
          </fieldset>
          <Select
            id={`${id}-type`}
            label="Package type"
            name="type"
            value={draft.type}
            error={errors.type}
            onChange={(event) => updateField("type", event.currentTarget.value)}
          >
            <option value="">Any travel style</option>
            {packageTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </Select>
          <Select
            id={`${id}-availability`}
            label="Availability"
            name="availability"
            value={draft.availability}
            error={errors.availability}
            onChange={(event) =>
              updateField("availability", event.currentTarget.value)
            }
          >
            <option value="any">Any · confirmation may be needed</option>
            <option value="confirmed">
              Agency-reported available on my dates
            </option>
          </Select>
          <Select
            id={`${id}-sort`}
            label="Sort packages"
            name="sort"
            value={draft.sort}
            error={errors.sort}
            onChange={(event) => updateField("sort", event.currentTarget.value)}
          >
            <option value="relevance">Relevance</option>
            <option value="price">
              <T>{"Total group price · low to high"}</T>
            </option>
            <option value="price-desc">
              <T>{"Total group price · high to low"}</T>
            </option>
            <option value="duration">
              <T>{"Duration · short to long"}</T>
            </option>
          </Select>
          {search.compare.length > 0 && (
            <input
              type="hidden"
              name="compare"
              value={search.compare.join(",")}
            />
          )}
          {search.season && (
            <input type="hidden" name="season" value={search.season} />
          )}
        </fieldset>
        <button
          type="button"
          onClick={close}
          className="home-text-link lg:hidden"
        >
          <T>{"Hide filters"}</T>
        </button>
      </form>
    </aside>
  );
}
