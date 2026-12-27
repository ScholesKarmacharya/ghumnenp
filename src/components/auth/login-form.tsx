"use client";

import { T } from "@/components/discovery/locale";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/link";
import { announceAccountEvent } from "@/features/auth/account-events";
import {
  LOGIN_PATH,
  loginFieldErrors,
  safeLoginNext,
  type LoginNext,
} from "@/features/auth/login-policy";

type View =
  | "editing"
  | "pending"
  | "credentials"
  | "invalid"
  | "unavailable"
  | "signed_in";
const messages = {
  credentials:
    "We couldn’t sign you in with those details. Check your email and password, and complete any required email confirmation.",
  invalid:
    "This sign-in request could not be accepted. Open the sign-in page again before trying.",
  unavailable:
    "We couldn’t confirm sign-in. It may have completed. Return to Ghumne before trying again.",
};
export function LoginForm({
  next,
  invalidDestination,
  signupMode = "held",
  recoveryMode = "held",
  resetReady = false,
}: {
  next: LoginNext;
  invalidDestination: boolean;
  signupMode?: "held" | "mock" | "reviewed";
  recoveryMode?: "held" | "mock" | "reviewed";
  resetReady?: boolean;
}) {
  const [view, setView] = useState<View>(
    invalidDestination ? "invalid" : "editing",
  );
  const [hydrated, setHydrated] = useState(false);
  const [visible, setVisible] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {},
  );
  const locked = useRef(false),
    mounted = useRef(false);
  const email = useRef<HTMLInputElement>(null),
    password = useRef<HTMLInputElement>(null),
    feedback = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    mounted.current = true;
    void Promise.resolve().then(() => {
      if (mounted.current) setHydrated(true);
    });
    return () => {
      mounted.current = false;
    };
  }, []);
  const terminal =
    view === "invalid" || view === "unavailable" || view === "signed_in";
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current || terminal || !hydrated) return;
    const values = new FormData(event.currentTarget);
    const fields = loginFieldErrors(
      values.get("email"),
      values.get("password"),
    );
    setErrors(fields);
    if (Object.keys(fields).length) {
      if (fields.email) email.current?.focus();
      else password.current?.focus();
      return;
    }
    locked.current = true;
    setView("pending");
    let result: View = "unavailable";
    try {
      const response = await fetch(LOGIN_PATH, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(values.get("email")).trim(),
          password: values.get("password"),
          next,
        }),
        signal: AbortSignal.timeout(15_000),
      });
      const data: unknown = await response.json();
      const state = data as { state?: unknown; next?: unknown } | null;
      const destination = safeLoginNext(state?.next);
      if (
        response.status === 200 &&
        state?.state === "signed_in" &&
        destination &&
        state?.next === next
      ) {
        // Full navigation reads the new session without reusing anonymous RSC data.
        result = "signed_in";
        announceAccountEvent("session_changed");
        if (mounted.current) window.location.assign(destination);
      } else if (response.status === 401 && state?.state === "credentials")
        result = "credentials";
      else if (
        [400, 403].includes(response.status) &&
        state?.state === "invalid"
      )
        result = "invalid";
    } catch {
      /* Uncertain transport outcome: no automatic retry or raw error. */
    }
    if (password.current) password.current.value = "";
    values.delete("password");
    if (!mounted.current) return;
    setVisible(false);
    setView(result);
    if (result === "credentials") locked.current = false;
    requestAnimationFrame(() => feedback.current?.focus());
  }
  return (
    <div className="space-y-6">
      <form
        action={LOGIN_PATH}
        method="post"
        onSubmit={submit}
        noValidate
        aria-label="Sign in"
        aria-busy={view === "pending"}
        className="space-y-5"
      >
        <fieldset
          disabled={!hydrated || view === "pending" || terminal}
          className="min-w-0 space-y-5"
        >
          <legend className="sr-only">Account credentials</legend>
          <Input
            ref={email}
            id="login-email"
            name="email"
            type="email"
            label="Email address"
            autoComplete="username"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={254}
            required
            error={errors.email}
          />
          <div className="space-y-2">
            <Input
              ref={password}
              id="login-password"
              name="password"
              type={visible ? "text" : "password"}
              label="Password"
              autoComplete="current-password"
              maxLength={1024}
              required
              error={errors.password}
            />
            <Button
              variant="ghost"
              aria-controls="login-password"
              className="px-2 text-sm"
              onClick={() => setVisible((value) => !value)}
            >
              {visible ? "Hide password" : "Show password"}
            </Button>
            <p role="status" className="sr-only">
              {visible ? "Password is visible." : "Password is hidden."}
            </p>
          </div>
          <Button
            type="submit"
            className="w-full"
            isLoading={view === "pending"}
            loadingLabel="Signing in…"
          >
            <T>{"Sign in"}</T>
          </Button>
        </fieldset>
        <p
          ref={feedback}
          tabIndex={-1}
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className={`text-sm leading-relaxed [overflow-wrap:anywhere] ${view === "credentials" || view === "invalid" ? "text-danger" : "text-muted"}`}
        >
          {view === "pending"
            ? "Signing in. Please wait."
            : view === "signed_in"
              ? "Signed in. Opening Ghumne…"
              : view === "editing"
                ? ""
                : messages[view]}
        </p>
        {!hydrated && (
          <p className="text-sm text-muted">
            Enable JavaScript to use this sign-in form. If it is enabled, wait
            for the page to finish loading.
          </p>
        )}
      </form>
      <div className="space-y-3 border-t border-border pt-5 text-sm leading-relaxed text-muted">
        <ButtonLink href="/account" variant="secondary" prefetch={false}>
          Your account
        </ButtonLink>
        <div className="space-y-2">
          <ButtonLink
            href="/forgot-password"
            variant="ghost"
            prefetch={false}
            aria-describedby="login-recovery-availability"
          >
            <T>{"Forgot password?"}</T>
          </ButtonLink>
          <p id="login-recovery-availability">
            {recoveryMode === "held"
              ? "Recovery is being prepared. No recovery email can be requested yet."
              : recoveryMode === "mock"
                ? "Local recovery preview only. No email will be sent or password changed."
                : resetReady
                  ? "Request a recovery link to choose a new password."
                  : "Recovery email requests are available. Password reset is still being prepared."}
          </p>
        </div>
        <div className="space-y-2">
          <ButtonLink
            href="/signup"
            variant="ghost"
            prefetch={false}
            aria-describedby="login-signup-availability"
          >
            Create a traveler account
          </ButtonLink>
          <p id="login-signup-availability">
            {signupMode === "held"
              ? "Registration is being prepared. New accounts cannot be created yet."
              : signupMode === "mock"
                ? "Local registration preview only. No account will be created."
                : "Email confirmation is required when creating an account."}
          </p>
        </div>
        <ButtonLink href="/" variant="secondary" prefetch={false}>
          Return to Ghumne
        </ButtonLink>
      </div>
    </div>
  );
}
