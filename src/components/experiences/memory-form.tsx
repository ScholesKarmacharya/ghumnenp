"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { T, useLocale } from "@/components/discovery/locale";
import { nepalToday } from "@/features/search/query";
import { districts } from "@/features/experiences/districts";
import {
  memorySchema,
  type TravelMemory,
} from "@/features/experiences/passport";
import { usePassport } from "./passport";
import {
  ExperienceHeading,
  ExperienceTabs,
  passportLinks,
  LocalNotice,
  LocalFeedback,
} from "./shared";
export function MemoryForm({
  id,
  district = "",
}: {
  id?: string;
  district?: string;
}) {
  const store = usePassport();
  const existing = store.data.memories.find((m) => m.id === id);
  return (
    <div className="space-y-7">
      <ExperienceHeading
        name="Passport"
        title={
          id
            ? "Keep your story up to date."
            : "Make a place part of your story."
        }
        description="A short note for your future self. Saved only in this browser, never published or uploaded."
      />
      <ExperienceTabs active="/passport/memories/new" links={passportLinks} />
      <LocalNotice />
      <LocalFeedback {...store} />
      {!store.ready ? (
        <p>Preparing your private memory form…</p>
      ) : id && !existing ? (
        <p role="alert">
          This memory is not on this device.{" "}
          <Link className="home-text-link" href="/passport">
            Return to Passport
          </Link>
        </p>
      ) : (
        <MemoryEditor
          key={id ?? "new"}
          existing={existing}
          initialDistrict={district}
          disabled={!!store.error}
          save={(record) =>
            store.update((p) => ({
              ...p,
              memories: existing
                ? p.memories.map((m) => (m.id === record.id ? record : m))
                : [...p.memories, record],
            }))
          }
        />
      )}
    </div>
  );
}
function MemoryEditor({
  existing,
  initialDistrict,
  disabled,
  save,
}: {
  existing?: TravelMemory;
  initialDistrict: string;
  disabled: boolean;
  save: (memory: TravelMemory) => boolean;
}) {
  const { t } = useLocale();
  const identifier = useRef(existing?.id ?? crypto.randomUUID());
  const submitting = useRef(false);
  const [photo, setPhoto] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [saved, setSaved] = useState(false);
  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo);
    },
    [photo],
  );
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saved || submitting.current) return;
    const data = new FormData(e.currentTarget);
    const parsed = memorySchema.safeParse({
      id: identifier.current,
      district: data.get("district"),
      destination: data.get("destination"),
      date: data.get("date"),
      title: data.get("title"),
      notes: data.get("notes"),
    });
    if (!parsed.success) {
      setErrors(parsed.error.flatten().fieldErrors);
      e.currentTarget
        .querySelector<HTMLElement>(
          `[name="${String(parsed.error.issues[0]?.path[0])}"]`,
        )
        ?.focus();
      return;
    }
    setErrors({});
    submitting.current = true;
    if (save(parsed.data)) setSaved(true);
    else submitting.current = false;
  }
  const field = (name: string) => ({
    "aria-invalid": !!errors[name] || undefined,
    "aria-describedby": errors[name] ? `memory-${name}-error` : undefined,
  });
  const error = (name: string) =>
    errors[name] && (
      <p
        id={`memory-${name}-error`}
        role="alert"
        className="mt-2 text-sm text-danger"
      >
        {errors[name][0]}
      </p>
    );
  return (
    <form
      data-device-local-form
      onSubmit={submit}
      className="max-w-3xl rounded-card border border-border bg-surface v4-panel p-5 sm:p-8"
    >
      <fieldset disabled={disabled || saved} className="space-y-5">
        <legend className="mb-5 font-display text-heading text-primary">
          <T>Travel memory</T>
        </legend>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <label className="text-sm font-semibold">
            <T>Destination</T>
            <input
              className="home-planning-input"
              name="destination"
              required
              maxLength={100}
              defaultValue={existing?.destination}
              {...field("destination")}
            />
            {error("destination")}
          </label>
          <label className="text-sm font-semibold">
            <T>District</T>
            <select
              name="district"
              aria-label={t("District")}
              required
              className="home-planning-input"
              defaultValue={existing?.district ?? initialDistrict}
              {...field("district")}
            >
              <option value="">Choose a district</option>
              {districts.map((d) => (
                <option value={d.id} key={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            {error("district")}
          </label>
        </div>
        <label className="block text-sm font-semibold">
          <T>Visit date</T>
          <input
            type="date"
            name="date"
            required
            min="1900-01-01"
            max={nepalToday()}
            className="home-planning-input"
            defaultValue={existing?.date}
            {...field("date")}
          />
          {error("date")}
        </label>
        <label className="block text-sm font-semibold">
          <T>Trip title</T>
          <input
            className="home-planning-input"
            name="title"
            required
            maxLength={100}
            defaultValue={existing?.title}
            {...field("title")}
          />
          {error("title")}
        </label>
        <label className="block text-sm font-semibold">
          <T>Personal notes</T>
          <textarea
            name="notes"
            aria-label={t("Personal notes")}
            rows={5}
            maxLength={1500}
            className="home-planning-input"
            defaultValue={existing?.notes}
            {...field("notes")}
          />
          {error("notes")}
        </label>
        <div className="space-y-3">
          <label className="block text-sm font-semibold">
            <T>Photograph preview</T>
            <input
              className="home-planning-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-describedby={
                photoError
                  ? "memory-photo-help memory-photo-error"
                  : "memory-photo-help"
              }
              aria-invalid={!!photoError || undefined}
              onChange={(e) => {
                const file = e.target.files?.[0];
                setPhotoError("");
                if (!file) {
                  setPhoto("");
                  return;
                }
                if (
                  !["image/jpeg", "image/png", "image/webp"].includes(
                    file.type,
                  ) ||
                  file.size > 5000000
                ) {
                  setPhotoError("Choose a JPEG, PNG or WebP under 5 MB.");
                  setPhoto("");
                  return;
                }
                setPhoto(URL.createObjectURL(file));
              }}
            />
          </label>
          <p
            id="memory-photo-help"
            className="text-sm leading-relaxed text-muted"
          >
            Optional local preview only. The photograph is not uploaded or saved
            and disappears when you leave or refresh. Your saved memory contains
            text only.
          </p>
          {photoError && (
            <p
              id="memory-photo-error"
              role="alert"
              className="text-sm text-danger"
            >
              {photoError}
            </p>
          )}
          {photo && (
            <Image
              src={photo}
              alt="Your selected local photograph preview"
              width={600}
              height={400}
              unoptimized
              onError={() => {
                setPhotoError(
                  "This file could not be previewed. Nothing was uploaded.",
                );
                setPhoto("");
              }}
              className="max-h-80 w-full rounded-control object-contain"
            />
          )}
        </div>
        <p className="text-sm text-muted">
          Please avoid contact details, identity documents or sensitive personal
          information.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button type="submit">
            <T>
              {existing ? "Save memory changes" : "Save memory on this device"}
            </T>
          </Button>
          <Link className="home-text-link" href="/passport">
            <T>Cancel</T>
          </Link>
        </div>
      </fieldset>
      {saved && (
        <div
          role="status"
          className="mt-5 space-y-3 rounded-control bg-home-inset p-4"
        >
          <p className="font-semibold text-primary">
            Memory saved privately on this device.
          </p>
          <Link className="home-text-link" href="/passport">
            View your Passport
          </Link>
        </div>
      )}
      <noscript>
        <p>
          JavaScript is required for private device storage. No memory has been
          submitted.
        </p>
      </noscript>
    </form>
  );
}
