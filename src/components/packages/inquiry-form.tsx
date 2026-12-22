"use client";
import { T } from "@/components/discovery/locale";
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useHydrated } from "@/components/ui/use-hydrated";
import { prepareInquiryDraft } from "@/features/discovery/inquiry-draft";

export function InquiryForm({
  packageTitle,
  agencyName,
  initialTravelers,
  initialStartsOn,
}: {
  packageTitle: string;
  agencyName: string;
  initialTravelers: number;
  initialStartsOn: string;
}) {
  const id = useId();
  const ready = useHydrated();
  const [draft, setDraft] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = prepareInquiryDraft(new FormData(event.currentTarget), {
      packageTitle,
      agencyName,
    });
    setErrors(result.errors);
    setDraft(result.draft);
    if (Object.keys(result.errors).length)
      event.currentTarget
        .querySelector<HTMLElement>(`[name="${Object.keys(result.errors)[0]}"]`)
        ?.focus();
  }
  return (
    <form
      onSubmit={submit}
      onChange={() => setDraft("")}
      onReset={() => {
        setDraft("");
        setErrors({});
      }}
      noValidate
      aria-label={`Ask ${agencyName}`}
      className="space-y-4"
    >
      <p className="rounded-control bg-home-inset p-3 text-sm leading-relaxed text-muted">
        Local draft only. No submission, emails or agency contact. Contact
        details are optional; they remain in this tab unless you download the
        draft. Do not enter sensitive documents or payment information.
      </p>
      <dl className="space-y-2 text-sm">
        <div>
          <dt className="font-semibold text-primary">Selected agency</dt>
          <dd>{agencyName}</dd>
        </div>
        <div>
          <dt className="font-semibold text-primary">Package / request</dt>
          <dd>{packageTitle}</dd>
        </div>
      </dl>
      <fieldset
        disabled={!ready}
        className="min-w-0 space-y-4 disabled:opacity-70"
      >
        <legend className="sr-only">Inquiry draft preferences</legend>
        <Input
          id={`${id}-name`}
          name="name"
          label="Your name"
          autoComplete="off"
          required
          maxLength={100}
          error={errors.name}
        />
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id={`${id}-travelers`}
            name="travelers"
            type="number"
            label="Travelers"
            min={1}
            max={10000}
            required
            defaultValue={initialTravelers}
            error={errors.travelers}
          />
          <Input
            id={`${id}-budget`}
            name="budget"
            label="Total group budget (NPR, optional)"
            inputMode="decimal"
            maxLength={17}
            error={errors.budget}
          />
          <Input
            id={`${id}-startsOn`}
            name="startsOn"
            type="date"
            label="Preferred start (optional)"
            defaultValue={initialStartsOn}
            error={errors.startsOn}
          />
          <Input
            id={`${id}-endsOn`}
            name="endsOn"
            type="date"
            label="Preferred return (optional)"
            error={errors.endsOn}
          />
        </div>
        <Select
          id={`${id}-contactPreference`}
          name="contactPreference"
          label="Contact preferences"
          defaultValue="Not selected"
          error={errors.contactPreference}
        >
          {["Not selected", "Email", "Phone", "WhatsApp"].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </Select>
        <Input
          id={`${id}-email`}
          name="email"
          type="email"
          label="Email (optional for this draft)"
          autoComplete="off"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={254}
          error={errors.email}
        />
        <Input
          id={`${id}-phone`}
          name="phone"
          type="tel"
          label="Phone (optional for this draft)"
          autoComplete="off"
          inputMode="tel"
          maxLength={40}
          error={errors.phone}
        />
        <Textarea
          id={`${id}-requirements`}
          name="requirements"
          label="Custom requirements (optional)"
          rows={3}
          maxLength={4000}
          error={errors.requirements}
        />
        <Textarea
          id={`${id}-message`}
          name="message"
          label="Additional message"
          hint="Ask about dates, inclusions or pickup points. Nothing is sent."
          rows={4}
          maxLength={4000}
          error={errors.message}
        />
        <div className="flex flex-wrap gap-3">
          <Button type="submit">
            <T>{"Review inquiry draft"}</T>
          </Button>
          <Button type="reset" variant="secondary">
            Clear private draft
          </Button>
        </div>
      </fieldset>
      <noscript>
        <p className="text-sm text-muted">
          JavaScript is required to prepare this private local draft. The
          controls stay disabled so no contact information is submitted through
          the URL.
        </p>
      </noscript>
      {draft && (
        <section
          aria-labelledby={`${id}-review-title`}
          className="home-brief-result space-y-3 rounded-control border border-border bg-home-inset p-4"
        >
          <h4
            id={`${id}-review-title`}
            className="font-display text-xl text-primary"
          >
            <T>{"Your inquiry draft"}</T>
          </h4>
          <p role="status" className="text-sm leading-relaxed text-muted">
            Review only. Nothing has been sent. You may edit the fields or
            download a private copy; there is no Send operation.
          </p>
          <pre className="font-sans text-sm leading-relaxed whitespace-pre-wrap break-words">
            {draft}
          </pre>
          <a
            href={`data:text/plain;charset=utf-8,${encodeURIComponent(draft)}`}
            download="ghumne-private-inquiry-draft.txt"
            className="home-text-link"
          >
            <T>{"Download inquiry draft"}</T>
          </a>
        </section>
      )}
    </form>
  );
}
