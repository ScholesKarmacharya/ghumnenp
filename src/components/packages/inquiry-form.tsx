"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { nepalToday, validDate } from "@/features/search/query";

type InquiryErrors = {
  name?: string;
  contact?: string;
  email?: string;
  phone?: string;
  travelers?: string;
  startsOn?: string;
  message?: string;
};

// Honest pre-launch inquiry: validates with the same limits as the prepared
// inquiry contract (features/inquiries/contract.ts) and produces a
// downloadable draft. Nothing is sent — there is no public handler yet.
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
  const [draft, setDraft] = useState("");
  const [errors, setErrors] = useState<InquiryErrors>({});
  const today = nepalToday();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const travelers = Number(String(data.get("travelers") ?? ""));
    const startsOn = String(data.get("startsOn") ?? "");
    const message = String(data.get("message") ?? "").trim();
    const next: InquiryErrors = {};
    if (!name) next.name = "Provide your name.";
    else if (name.length > 100)
      next.name = "Keep your name under 100 characters.";
    if (!email && !phone) next.contact = "Provide an email or phone number.";
    if (
      email &&
      (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    )
      next.email = "Enter a valid email address.";
    if (
      phone &&
      (phone.length < 6 ||
        phone.length > 40 ||
        !/^[+]?[0-9][0-9 ()-]+$/.test(phone))
    )
      next.phone =
        "Enter a valid phone number, or leave it blank and give an email.";
    if (!Number.isInteger(travelers) || travelers < 1 || travelers > 10000)
      next.travelers = "Enter a whole number of travelers from 1 to 10,000.";
    if (!validDate(startsOn)) next.startsOn = "Choose a valid travel date.";
    if (message.length > 4000)
      next.message = "Keep your message under 4,000 characters.";
    setErrors(next);
    if (Object.keys(next).length) {
      setDraft("");
      return;
    }
    setDraft(
      [
        `Inquiry for ${agencyName}`,
        `Package: ${packageTitle}`,
        `Travelers: ${travelers}`,
        `Preferred start date: ${startsOn}`,
        `Name: ${name}`,
        email ? `Email: ${email}` : `Phone: ${phone}`,
        ...(phone && email ? [`Phone: ${phone}`] : []),
        ...(message ? ["", "Message:", message] : []),
        "",
        "Prepared with Ghumne. Not sent yet — inquiry submission opens soon.",
      ].join("\n"),
    );
  }

  return (
    <form
      onSubmit={submit}
      onChange={() => setDraft("")}
      noValidate
      aria-label={`Ask ${agencyName}`}
      className="space-y-4"
    >
      <Input
        id="inquiry-name"
        name="name"
        label="Your name"
        autoComplete="name"
        required
        error={errors.name}
      />
      <Input
        id="inquiry-email"
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        inputMode="email"
        autoCapitalize="none"
        spellCheck={false}
        hint="Email or phone — at least one, so the agency can reply."
        error={errors.email ?? errors.contact}
      />
      <Input
        id="inquiry-phone"
        name="phone"
        type="tel"
        label="Phone (optional if email given)"
        autoComplete="tel"
        inputMode="tel"
        error={errors.phone}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          id="inquiry-travelers"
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
          id="inquiry-starts-on"
          name="startsOn"
          type="date"
          label="Preferred start"
          required
          min={today}
          defaultValue={initialStartsOn}
          error={errors.startsOn}
        />
      </div>
      <Textarea
        id="inquiry-message"
        name="message"
        label="Message (optional)"
        hint="Ask about dates, inclusions, pickup points or anything else."
        rows={4}
        error={errors.message}
      />
      {errors.contact && (
        <p role="alert" className="text-sm text-danger">
          {errors.contact}
        </p>
      )}
      <Button type="submit" className="w-full">
        Prepare my inquiry
      </Button>
      {draft && (
        <div
          role="status"
          className="home-brief-result space-y-3 rounded-control border border-border bg-home-inset p-4"
        >
          <h4 className="font-display text-lg font-semibold text-primary">
            Your inquiry draft
          </h4>
          <p className="text-sm leading-relaxed text-muted">
            Not sent yet — inquiry submission opens soon, and agencies will
            reply from there. Download this draft to keep your questions ready.
          </p>
          <pre className="font-sans text-sm leading-relaxed whitespace-pre-wrap break-words">
            {draft}
          </pre>
          <a
            href={`data:text/plain;charset=utf-8,${encodeURIComponent(draft)}`}
            download="ghumne-inquiry-draft.txt"
            className="home-text-link"
          >
            Download inquiry draft
          </a>
        </div>
      )}
    </form>
  );
}
