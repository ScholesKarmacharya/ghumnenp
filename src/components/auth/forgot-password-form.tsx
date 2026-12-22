"use client";
import { T } from "@/components/discovery/locale";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/link";
import {
  FORGOT_PATH,
  recoveryEmailError,
} from "@/features/auth/recovery-policy";

export function ForgotPasswordForm({
  enabled,
  mock,
}: {
  enabled: boolean;
  mock: boolean;
}) {
  const [hydrated, setHydrated] = useState(false),
    [view, setView] = useState<
      "editing" | "pending" | "check_email" | "unavailable"
    >("editing");
  const [error, setError] = useState<string>();
  const email = useRef<HTMLInputElement>(null),
    feedback = useRef<HTMLDivElement>(null);
  const sent = useRef(false),
    mounted = useRef(false);
  useLayoutEffect(() => {
    if (view === "check_email" || view === "unavailable")
      feedback.current?.focus();
  }, [view]);
  useEffect(() => {
    mounted.current = true;
    void Promise.resolve().then(() => {
      if (mounted.current) setHydrated(true);
    });
    return () => {
      mounted.current = false;
    };
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enabled || !hydrated || sent.current || view !== "editing") return;
    const values = new FormData(event.currentTarget);
    const invalid = recoveryEmailError(values.get("email"));
    setError(invalid);
    if (invalid) {
      email.current?.focus();
      return;
    }
    sent.current = true;
    setView("pending");
    let result: "check_email" | "unavailable" = "unavailable";
    try {
      const response = await fetch(FORGOT_PATH, {
        method: "POST",
        credentials: "omit",
        cache: "no-store",
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: String(values.get("email")).trim() }),
        signal: AbortSignal.timeout(15_000),
      });
      const data: unknown = await response.json();
      if (
        response.status === 200 &&
        data &&
        typeof data === "object" &&
        Object.keys(data).length === 1 &&
        "state" in data &&
        data.state === "check_email"
      )
        result = "check_email";
    } catch {
      /* No automatic retry when delivery/acknowledgement is uncertain. */
    }
    if (email.current) email.current.value = "";
    values.delete("email");
    if (!mounted.current) return;
    setView(result);
  }
  return (
    <div className="space-y-6">
      {mock && (
        <p className="rounded-control border border-border bg-surface-muted p-3 text-sm leading-relaxed text-primary">
          Local demonstration only. The server cannot request recovery emails in
          mock mode.
        </p>
      )}
      {!enabled ? (
        <div className="space-y-3">
          <h2 className="font-display text-2xl text-primary">
            Password recovery is not open yet
          </h2>
          <p className="leading-relaxed text-muted">
            We are preparing account recovery. No email will be requested from
            this page.
          </p>
        </div>
      ) : view === "check_email" || view === "unavailable" ? (
        <div
          ref={feedback}
          tabIndex={-1}
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="space-y-3 rounded-control border border-border bg-surface-muted p-4"
        >
          <h2 className="font-display text-2xl text-primary">
            {view === "check_email"
              ? "Check your email"
              : "Recovery request could not be confirmed"}
          </h2>
          <p className="leading-relaxed text-muted">
            {view === "check_email"
              ? "If an eligible account matches that address, a recovery email may arrive. Follow the link to choose a new password. This page cannot confirm account existence or delivery."
              : "The request may have completed. Check your inbox before starting another request. Nothing will be retried automatically."}
          </p>
        </div>
      ) : (
        <form
          action={FORGOT_PATH}
          method="post"
          onSubmit={submit}
          noValidate
          aria-label="Request password recovery"
          aria-busy={view === "pending"}
          className="space-y-5"
        >
          <fieldset
            disabled={!hydrated || view === "pending"}
            className="min-w-0 space-y-5"
          >
            <legend className="sr-only">Recovery email</legend>
            <Input
              ref={email}
              id="recovery-email"
              name="email"
              label="Email address"
              type="email"
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={254}
              required
              error={error}
            />
            <Button
              type="submit"
              className="w-full"
              isLoading={view === "pending"}
              loadingLabel="Requesting recovery…"
            >
              Request recovery link
            </Button>
          </fieldset>
          <p role="status" aria-live="polite" className="text-sm text-muted">
            {view === "pending" ? "Requesting recovery. Please wait." : ""}
          </p>
          {!hydrated && (
            <p className="text-sm leading-relaxed text-muted">
              Enable JavaScript to use this recovery form. If it is enabled,
              wait for the page to finish loading.
            </p>
          )}
        </form>
      )}
      <div className="border-t border-border pt-5">
        <ButtonLink href="/login" variant="secondary" prefetch={false}>
          <T>{"Back to sign in"}</T>
        </ButtonLink>
      </div>
    </div>
  );
}
