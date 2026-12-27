"use client";

import { T } from "@/components/discovery/locale";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/link";
import { announceAccountEvent } from "@/features/auth/account-events";
import {
  parseConfirmationFragment,
  safeConfirmationNext,
  VERIFY_PATH,
  type ConfirmationPayload,
  type ConfirmationState,
} from "@/features/auth/confirmation-policy";

type View = ConfirmationState | "loading" | "ready" | "submitting";
const COPY: Record<View, { title: string; description: string }> = {
  loading: {
    title: "Confirm your email",
    description: "Checking your confirmation link on this device.",
  },
  ready: {
    title: "Confirm your email",
    description:
      "Confirm and sign in to the account this email was sent to. Only continue with your own confirmation link.",
  },
  submitting: {
    title: "Confirming your email",
    description: "Please keep this page open while we confirm your email.",
  },
  confirmed: {
    title: "Your email is confirmed",
    description:
      "Your Ghumne session is ready on this device. Another sign-in is not needed here. Continue exploring Nepal or open your account.",
  },
  expired: {
    title: "This confirmation link has expired",
    description:
      "It may have expired or already been used. Open your most recent confirmation email. This page does not send another email.",
  },
  invalid: {
    title: "This confirmation link is not valid",
    description:
      "Open the complete link from your Ghumne confirmation email. No account details are shown here.",
  },
  unavailable: {
    title: "We could not complete confirmation",
    description:
      "Confirmation may have completed, but we could not verify the result. Do not repeatedly submit the link. No additional email has been sent.",
  },
};

export function EmailConfirmation() {
  const [view, setView] = useState<View>("loading");
  const [next, setNext] = useState<"/" | "/packages">("/packages");
  const payload = useRef<ConfirmationPayload | null>(null);
  const captured = useRef(false),
    initial = useRef<View>("invalid"),
    sent = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    let active = true;
    if (!captured.current) {
      captured.current = true;
      const fragment = window.location.hash;
      // Erase even malformed fragments/search before any explicit verification request.
      try {
        window.history.replaceState(window.history.state, "", "/auth/confirm");
        payload.current = parseConfirmationFragment(fragment);
      } catch {
        payload.current = null;
      }
      initial.current = payload.current ? "ready" : "invalid";
    }
    // Hydrated browser-only input; never serialize the token in React state/HTML.
    void Promise.resolve().then(() => {
      if (active) setView(initial.current);
    });
    return () => {
      active = false;
    };
  }, []);

  async function confirm() {
    if (sent.current || !payload.current) return;
    sent.current = true;
    const body = JSON.stringify(payload.current);
    payload.current = null;
    setView("submitting");
    try {
      const response = await fetch(VERIFY_PATH, {
        method: "POST",
        credentials: "same-origin",
        redirect: "error",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body,
        signal: AbortSignal.timeout(15_000),
      });
      const result: unknown = await response.json();
      const data = result as { state?: unknown; next?: unknown } | null;
      const destination = safeConfirmationNext(data?.next);
      if (
        response.status === 200 &&
        data?.state === "confirmed" &&
        destination
      ) {
        setNext(destination);
        announceAccountEvent("session_changed");
        setView("confirmed");
      } else if (response.status === 410 && data?.state === "expired")
        setView("expired");
      else if (
        [400, 403].includes(response.status) &&
        data?.state === "invalid"
      )
        setView("invalid");
      else setView("unavailable");
    } catch {
      setView("unavailable");
    }
    heading.current?.focus();
  }

  return (
    <section aria-labelledby="confirmation-heading" className="space-y-7">
      <div
        aria-live="polite"
        aria-atomic="true"
        aria-busy={view === "loading" || view === "submitting"}
        className="space-y-4"
      >
        <p className="text-sm font-medium text-muted">
          <T>{"Your Ghumne account"}</T>
        </p>
        <h1
          id="confirmation-heading"
          ref={heading}
          tabIndex={-1}
          className="font-display text-3xl leading-tight text-primary sm:text-4xl"
        >
          {COPY[view].title}
        </h1>
        <p className="text-muted">{COPY[view].description}</p>
      </div>
      {view === "ready" || view === "submitting" ? (
        <Button
          className="w-full"
          onClick={confirm}
          isLoading={view === "submitting"}
          loadingLabel="Confirming email…"
        >
          Confirm email
        </Button>
      ) : null}
      {view === "confirmed" ? (
        <div className="space-y-3">
          <ButtonLink className="w-full" href={next} prefetch={false}>
            Continue exploring
          </ButtonLink>
          <ButtonLink href="/account" variant="secondary" prefetch={false}>
            Your account
          </ButtonLink>
        </div>
      ) : (
        <ButtonLink href="/" variant="secondary" prefetch={false}>
          Return to Ghumne
        </ButtonLink>
      )}
      {["expired", "invalid", "unavailable"].includes(view) && (
        <p className="text-sm leading-relaxed text-muted">
          Already have a confirmed account?{" "}
          <ButtonLink href="/login" variant="ghost" prefetch={false}>
            <T>{"Sign in"}</T>
          </ButtonLink>
        </p>
      )}
      <noscript>
        <p className="text-muted">
          Enable JavaScript to confirm your email securely. This link is not
          verified until you choose Confirm email.
        </p>
      </noscript>
    </section>
  );
}
