"use client";
import { T } from "@/components/discovery/locale";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/link";
import {
  RESET_PATH,
  parseRecoveryFragment,
  resetFieldErrors,
  type RecoveryToken,
} from "@/features/auth/recovery-policy";
import {
  passwordGuidance,
  type PasswordPolicy,
} from "@/features/auth/signup-policy";

type View =
  | "loading"
  | "held"
  | "ready"
  | "pending"
  | "updated"
  | "expired"
  | "invalid"
  | "unavailable";
const copy = {
  loading: [
    "Open your recovery link",
    "Enable JavaScript to read your recovery link. If it is enabled, wait for the page to finish loading.",
  ],
  held: [
    "Password reset is not open yet",
    "Password updates are unavailable while account recovery is being prepared. No recovery link has been consumed.",
  ],
  updated: [
    "Password updated",
    "Your password update was acknowledged. Sign in with your new password. This page has not signed you in.",
  ],
  expired: [
    "This recovery link has expired or was already used",
    "Open your most recent recovery email. If needed, start a new recovery request yourself.",
  ],
  invalid: [
    "This recovery link is not valid",
    "Open the complete link from your own Ghumne recovery email. A normal sign-in session cannot authorize a password reset here.",
  ],
  unavailable: [
    "Password reset could not be confirmed",
    "The link may have been consumed or the password may have changed. Nothing will be retried automatically. Try signing in before requesting another link.",
  ],
} as const;

export function ResetPasswordForm({
  policy,
  mock,
}: {
  policy: PasswordPolicy | null;
  mock: boolean;
}) {
  const [view, setView] = useState<View>("loading");
  const [errors, setErrors] = useState<{
    password?: string;
    confirmPassword?: string;
  }>({});
  const [shown, setShown] = useState({ password: false, confirmation: false });
  const token = useRef<RecoveryToken | null>(null),
    captured = useRef(false),
    initial = useRef<View>("invalid");
  const sent = useRef(false),
    mounted = useRef(false);
  const password = useRef<HTMLInputElement>(null),
    confirmation = useRef<HTMLInputElement>(null),
    feedback = useRef<HTMLDivElement>(null);
  useEffect(() => {
    mounted.current = true;
    if (!captured.current) {
      captured.current = true;
      const fragment = window.location.hash;
      try {
        window.history.replaceState(
          window.history.state,
          "",
          "/reset-password",
        );
        token.current = policy ? parseRecoveryFragment(fragment) : null;
      } catch {
        token.current = null;
      }
      initial.current = !policy ? "held" : token.current ? "ready" : "invalid";
    }
    void Promise.resolve().then(() => {
      if (mounted.current) setView(initial.current);
    });
    return () => {
      mounted.current = false;
    };
  }, [policy]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sent.current || view !== "ready" || !token.current || !policy) return;
    const values = new FormData(event.currentTarget);
    const fields = resetFieldErrors(
      values.get("password"),
      values.get("confirmPassword"),
      policy,
    );
    setErrors(fields);
    if (Object.keys(fields).length) {
      (fields.password ? password : confirmation).current?.focus();
      return;
    }
    sent.current = true;
    const payload = token.current;
    token.current = null;
    setView("pending");
    let result: View = "unavailable";
    try {
      const response = await fetch(RESET_PATH, {
        method: "POST",
        credentials: "omit",
        cache: "no-store",
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          password: values.get("password"),
          confirmPassword: values.get("confirmPassword"),
        }),
        signal: AbortSignal.timeout(25_000),
      });
      const data: unknown = await response.json();
      if (
        data &&
        typeof data === "object" &&
        Object.keys(data).length === 1 &&
        "state" in data
      ) {
        if (response.status === 200 && data.state === "updated")
          result = "updated";
        else if (response.status === 410 && data.state === "expired")
          result = "expired";
        else if (
          [400, 403].includes(response.status) &&
          data.state === "invalid"
        )
          result = "invalid";
      }
    } catch {
      /* May have consumed OTP or changed password: never repeat. */
    }
    for (const ref of [password, confirmation])
      if (ref.current) ref.current.value = "";
    values.delete("password");
    values.delete("confirmPassword");
    if (!mounted.current) return;
    setShown({ password: false, confirmation: false });
    setView(result);
    requestAnimationFrame(() => feedback.current?.focus());
  }
  const message =
    view === "ready" || view === "pending" ? copy.held : copy[view];
  return (
    <div className="space-y-6">
      {mock && (
        <p className="rounded-control border border-border bg-surface-muted p-3 text-sm leading-relaxed text-primary">
          Local demonstration only. Password guidance uses a mock policy, not
          verified Supabase settings. The server cannot consume links or change
          passwords in mock mode.
        </p>
      )}
      {(view === "ready" || view === "pending") && policy ? (
        <form
          action={RESET_PATH}
          method="post"
          onSubmit={submit}
          noValidate
          aria-label="Reset password"
          aria-busy={view === "pending"}
          className="space-y-5"
        >
          <p className="text-sm leading-relaxed text-muted">
            Your link will be verified when you submit. Only continue with your
            own recovery email. A new password is not saved until recovery
            verification succeeds.
          </p>
          <fieldset disabled={view === "pending"} className="min-w-0 space-y-5">
            <legend className="sr-only">
              <T>{"New password"}</T>
            </legend>
            <div className="space-y-2">
              <Input
                ref={password}
                id="reset-password"
                name="password"
                label="New password"
                type={shown.password ? "text" : "password"}
                autoComplete="new-password"
                maxLength={1024}
                required
                hint={passwordGuidance(policy)}
                error={errors.password}
              />
              <Button
                variant="ghost"
                className="px-2 text-sm"
                aria-controls="reset-password"
                onClick={() =>
                  setShown((old) => ({ ...old, password: !old.password }))
                }
              >
                {shown.password ? "Hide password" : "Show password"}
              </Button>
              <p role="status" className="sr-only">
                {shown.password
                  ? "Password is visible."
                  : "Password is hidden."}
              </p>
            </div>
            <div className="space-y-2">
              <Input
                ref={confirmation}
                id="reset-confirm-password"
                name="confirmPassword"
                label="Confirm new password"
                type={shown.confirmation ? "text" : "password"}
                autoComplete="new-password"
                maxLength={1024}
                required
                error={errors.confirmPassword}
              />
              <Button
                variant="ghost"
                className="px-2 text-sm"
                aria-controls="reset-confirm-password"
                onClick={() =>
                  setShown((old) => ({
                    ...old,
                    confirmation: !old.confirmation,
                  }))
                }
              >
                {shown.confirmation
                  ? "Hide confirmation password"
                  : "Show confirmation password"}
              </Button>
              <p role="status" className="sr-only">
                {shown.confirmation
                  ? "Confirmation password is visible."
                  : "Confirmation password is hidden."}
              </p>
            </div>
            <Button
              type="submit"
              className="w-full"
              isLoading={view === "pending"}
              loadingLabel="Resetting password…"
            >
              Reset password
            </Button>
          </fieldset>
          <p role="status" aria-live="polite" className="text-sm text-muted">
            {view === "pending"
              ? "Verifying your recovery link and updating your password. Please wait."
              : ""}
          </p>
        </form>
      ) : (
        <div
          ref={feedback}
          tabIndex={-1}
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="space-y-3 rounded-control border border-border bg-surface-muted p-4 [overflow-wrap:anywhere]"
        >
          <h2 className="font-display text-2xl text-primary">{message[0]}</h2>
          <p className="leading-relaxed text-muted">{message[1]}</p>
        </div>
      )}
      <div className="flex flex-wrap gap-3 border-t border-border pt-5">
        <ButtonLink href="/login" variant="secondary" prefetch={false}>
          <T>{"Back to sign in"}</T>
        </ButtonLink>
        {(view === "invalid" ||
          view === "expired" ||
          view === "unavailable") && (
          <ButtonLink href="/forgot-password" variant="ghost" prefetch={false}>
            Request a new link
          </ButtonLink>
        )}
      </div>
    </div>
  );
}
