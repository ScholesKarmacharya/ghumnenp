"use client";

import { T } from "@/components/discovery/locale";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/link";
import {
  SIGNUP_PATH,
  passwordGuidance,
  signupFieldErrors,
  type PasswordPolicy,
  type SignupFields,
} from "@/features/auth/signup-policy";
import { Icon } from "@/components/home/icon";

export function SignupForm({
  policy,
  mock,
}: {
  policy: PasswordPolicy;
  mock: boolean;
}) {
  const [view, setView] = useState<
    "editing" | "pending" | "check_email" | "unavailable"
  >("editing");
  const [hydrated, setHydrated] = useState(false);
  const [shown, setShown] = useState({
    password: false,
    confirmPassword: false,
  });
  const [errors, setErrors] = useState<SignupFields>({});
  const [passwordValue, setPasswordValue] = useState("");
  const passwordRequirements = [
    {
      label: `At least ${policy.minLength} characters`,
      met: Array.from(passwordValue).length >= policy.minLength,
    },
    ...policy.requiredCharacters.map((group) => ({
      label: `Includes ${group.label}`,
      met: Array.from(passwordValue).some((character) =>
        group.characters.includes(character),
      ),
    })),
  ];
  const locked = useRef(false),
    mounted = useRef(false);
  const email = useRef<HTMLInputElement>(null),
    password = useRef<HTMLInputElement>(null),
    confirmation = useRef<HTMLInputElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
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
    if (locked.current || view !== "editing" || !hydrated) return;
    const values = new FormData(event.currentTarget);
    const fields = signupFieldErrors(
      values.get("email"),
      values.get("password"),
      values.get("confirmPassword"),
      policy,
    );
    setErrors(fields);
    if (Object.keys(fields).length) {
      (fields.email
        ? email
        : fields.password
          ? password
          : confirmation
      ).current?.focus();
      return;
    }
    locked.current = true;
    setView("pending");
    let result: "check_email" | "unavailable" = "unavailable";
    try {
      const response = await fetch(SIGNUP_PATH, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(values.get("email")).trim(),
          password: values.get("password"),
          confirmPassword: values.get("confirmPassword"),
        }),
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
      /* Acknowledgement is uncertain. No automatic or in-place retry. */
    }
    for (const ref of [email, password, confirmation])
      if (ref.current) ref.current.value = "";
    for (const key of ["email", "password", "confirmPassword"])
      values.delete(key);
    if (!mounted.current) return;
    setShown({ password: false, confirmPassword: false });
    setPasswordValue("");
    setView(result);
    requestAnimationFrame(() => feedback.current?.focus());
  }
  return (
    <div className="space-y-6">
      {mock && (
        <p className="rounded-control border border-border bg-surface-muted p-3 text-sm leading-relaxed text-primary">
          Local demonstration only. Password guidance uses a mock policy, not
          verified Supabase settings. The server will not register an account in
          this mode.
        </p>
      )}
      {view === "check_email" || view === "unavailable" ? (
        <div
          ref={feedback}
          tabIndex={-1}
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="space-y-3 rounded-control border border-border bg-surface-muted p-4 [overflow-wrap:anywhere]"
        >
          <h2 className="font-display text-2xl text-primary">
            {view === "check_email"
              ? "Check your email"
              : "Registration could not be confirmed"}
          </h2>
          {view === "check_email" ? (
            <>
              <p className="leading-relaxed text-muted">
                If registration can proceed, look for a confirmation email.
                Follow its link and choose Confirm email to confirm your address
                and start a session on that device. After successful
                confirmation, another sign-in is not needed there.
              </p>
              <p className="text-sm leading-relaxed text-muted">
                This page cannot confirm delivery or whether an account already
                exists. If you already have a confirmed account, you can sign
                in.
              </p>
            </>
          ) : (
            <p className="leading-relaxed text-muted">
              The request may have completed. Check your inbox before starting
              another registration. Nothing will be retried automatically.
            </p>
          )}
          <p className="text-sm leading-relaxed text-muted">
            A new confirmation link cannot be requested from this page yet.
          </p>
        </div>
      ) : (
        <form
          action={SIGNUP_PATH}
          method="post"
          onSubmit={submit}
          noValidate
          aria-label="Create traveler account"
          aria-busy={view === "pending"}
          className="space-y-5"
        >
          <fieldset
            disabled={!hydrated || view === "pending"}
            className="min-w-0 space-y-5"
          >
            <legend className="sr-only">Traveler registration details</legend>
            <Input
              ref={email}
              id="signup-email"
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
                id="signup-password"
                name="password"
                type={shown.password ? "text" : "password"}
                label="Password"
                autoComplete="new-password"
                maxLength={1024}
                hint={passwordGuidance(policy)}
                required
                error={errors.password}
                onChange={(event) =>
                  setPasswordValue(event.currentTarget.value)
                }
              />
              <ul
                aria-label="Password requirements"
                className="space-y-1.5 pt-1 text-sm"
              >
                {passwordRequirements.map((requirement) => (
                  <li
                    key={requirement.label}
                    className={`flex items-start gap-2 ${requirement.met ? "font-medium text-success" : "text-muted"}`}
                  >
                    {requirement.met ? (
                      <Icon name="check" className="mt-0.5 size-4 shrink-0" />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="mt-[7px] size-2 shrink-0 rounded-full border-2 border-border-strong"
                      />
                    )}
                    <span>
                      {requirement.label}
                      {requirement.met && (
                        <span className="sr-only"> (met)</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
              <Button
                variant="ghost"
                className="px-2 text-sm"
                aria-controls="signup-password"
                onClick={() =>
                  setShown((old) => ({ ...old, password: !old.password }))
                }
              >
                {shown.password ? "Hide password" : "Show password"}
              </Button>
              <p className="sr-only" role="status">
                {shown.password
                  ? "Password is visible."
                  : "Password is hidden."}
              </p>
            </div>
            <div className="space-y-2">
              <Input
                ref={confirmation}
                id="signup-confirm-password"
                name="confirmPassword"
                type={shown.confirmPassword ? "text" : "password"}
                label="Confirm password"
                autoComplete="new-password"
                maxLength={1024}
                required
                error={errors.confirmPassword}
              />
              <Button
                variant="ghost"
                className="px-2 text-sm"
                aria-controls="signup-confirm-password"
                onClick={() =>
                  setShown((old) => ({
                    ...old,
                    confirmPassword: !old.confirmPassword,
                  }))
                }
              >
                {shown.confirmPassword
                  ? "Hide confirmation password"
                  : "Show confirmation password"}
              </Button>
              <p className="sr-only" role="status">
                {shown.confirmPassword
                  ? "Confirmation password is visible."
                  : "Confirmation password is hidden."}
              </p>
            </div>
            <p className="text-sm leading-relaxed text-muted">
              Email confirmation is required before sign-in. Submitting does not
              confirm email delivery.
            </p>
            <Button
              type="submit"
              className="w-full"
              isLoading={view === "pending"}
              loadingLabel="Submitting registration…"
            >
              Create traveler account
            </Button>
          </fieldset>
          <p role="status" aria-live="polite" className="text-sm text-muted">
            {view === "pending" ? "Submitting registration. Please wait." : ""}
          </p>
          {!hydrated && (
            <p className="text-sm text-muted">
              Enable JavaScript to use this registration form. If it is enabled,
              wait for the page to finish loading.
            </p>
          )}
        </form>
      )}
      <div className="space-y-3 border-t border-border pt-5 text-sm leading-relaxed text-muted">
        <p>Already have an account?</p>
        <ButtonLink href="/login" variant="secondary" prefetch={false}>
          <T>{"Sign in"}</T>
        </ButtonLink>
      </div>
    </div>
  );
}
