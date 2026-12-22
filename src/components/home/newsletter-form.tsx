"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/choice";
import { Input } from "@/components/ui/input";
import { Icon } from "./icon";

// Pre-launch newsletter signup. Validates locally and confirms on-screen
// only — no address is stored or sent anywhere yet.
export function NewsletterForm() {
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("newsletter-email") ?? "").trim();
    const consent = data.get("newsletter-consent") === "on";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      setError("Enter a valid email address.");
      return;
    }
    if (!consent) {
      setError("Please confirm we may email you about the Ghumne launch.");
      return;
    }
    setError("");
    setDone(true);
  }

  if (done) {
    return (
      <p role="status" className="max-w-md text-sm leading-relaxed text-white">
        You’re on the list. We’ll email you when the first journal launches —
        your address stays only in this tab until then.
      </p>
    );
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Newsletter signup"
      className="max-w-md space-y-3"
    >
      <div className="flex gap-2">
        <div className="min-w-0 flex-1 [&_label]:sr-only">
          <Input
            id="newsletter-email"
            name="newsletter-email"
            type="email"
            label="Email address"
            autoComplete="email"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Your email address"
            required
            error={error || undefined}
            className="border-transparent bg-white/95 shadow-sm"
          />
        </div>
        <Button
          type="submit"
          className="shrink-0 bg-scarlet hover:bg-scarlet-dark"
        >
          Subscribe
          <Icon name="arrow" className="size-4" />
        </Button>
      </div>
      <Checkbox
        id="newsletter-consent"
        name="newsletter-consent"
        label="Email me about the Ghumne launch and new journeys."
        className="accent-scarlet"
      />
    </form>
  );
}
