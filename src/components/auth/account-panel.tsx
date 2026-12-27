"use client";
import { T } from "@/components/discovery/locale";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/link";
import {
  ACCOUNT_PATH,
  PROFILE_PATH,
  LOGOUT_PATH,
  accountSchema,
  displayNameError,
  type Account,
} from "@/features/auth/account-policy";
import {
  announceAccountEvent,
  storedSignout,
  subscribeAccountEvents,
} from "@/features/auth/account-events";

type View =
  | "loading"
  | "ready"
  | "anonymous"
  | "invalid_session"
  | "unconfirmed"
  | "missing"
  | "unavailable"
  | "conflict"
  | "signing_out"
  | "signed_out"
  | "uncertain";
const copy: Record<Exclude<View, "ready">, [string, string]> = {
  loading: [
    "Checking your account",
    "Private details remain hidden until your session is verified.",
  ],
  anonymous: [
    "Sign in to view your account",
    "Your personal information is available only after sign-in.",
  ],
  invalid_session: [
    "Your session is no longer valid",
    "Sign in again to view your account. No profile information was loaded.",
  ],
  unconfirmed: [
    "Email confirmation is needed",
    "Complete your email confirmation before viewing or editing your profile.",
  ],
  missing: [
    "Your profile is not available",
    "Your identity was checked, but its profile could not be found. No profile has been created automatically.",
  ],
  unavailable: [
    "Your account could not be verified",
    "Private information is hidden. If a save was interrupted, reload your account to check the result before saving again.",
  ],
  conflict: [
    "Your profile changed",
    "Another update or session change occurred. Reload your account and review the current name before saving again.",
  ],
  signing_out: [
    "Signing out on this device",
    "Account information is hidden while the request completes.",
  ],
  signed_out: [
    "Account information is hidden",
    "Sign-out was requested on this browser. Return to sign in to start a new session.",
  ],
  uncertain: [
    "Sign-out could not be confirmed",
    "Account information is hidden, but browser cookie cleanup and server revocation could not be confirmed. Nothing will be retried automatically.",
  ],
};
type CookieEvents = {
  addEventListener(type: string, fn: (event: Event) => void): void;
  removeEventListener(type: string, fn: (event: Event) => void): void;
};

export function AccountPanel({ mock }: { mock: boolean }) {
  const [hydrated, setHydrated] = useState(false);
  const [view, setView] = useState<View>("loading"),
    [account, setAccount] = useState<Account | null>(null);
  const [saving, setSaving] = useState(false),
    [error, setError] = useState<string>(),
    [message, setMessage] = useState("");
  const name = useRef<HTMLInputElement>(null),
    feedback = useRef<HTMLDivElement>(null);
  const generation = useRef(0),
    mounted = useRef(false),
    fenced = useRef(false),
    writing = useRef(false),
    logoutSent = useRef(false);
  const controller = useRef<AbortController | null>(null),
    current = useRef<Account | null>(null);
  const draft = useRef<{ revision: string; name: string } | null>(null);
  const invalidate = useCallback(() => {
    generation.current++;
    controller.current?.abort();
    controller.current = null;
  }, []);
  const hide = useCallback(() => {
    invalidate();
    current.current = null;
    draft.current = null;
    setAccount(null);
    setSaving(false);
    writing.current = false;
  }, [invalidate]);
  const load = useCallback(async () => {
    if (!mounted.current || fenced.current || logoutSent.current) return;
    const old = current.current;
    if (old && name.current)
      draft.current = { revision: old.revision, name: name.current.value };
    generation.current++;
    const run = generation.current;
    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;
    current.current = null;
    setAccount(null);
    setView("loading");
    setSaving(false);
    writing.current = false;
    try {
      const response = await fetch(ACCOUNT_PATH, {
        credentials: "same-origin",
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.any([abort.signal, AbortSignal.timeout(15_000)]),
      });
      const data: unknown = await response.json();
      if (!mounted.current || run !== generation.current || fenced.current)
        return;
      const body = data as { state?: unknown; account?: unknown };
      const parsed = accountSchema.safeParse(body?.account);
      if (response.status === 200 && body.state === "ready" && parsed.success) {
        const same = draft.current?.revision === parsed.data.revision;
        setAccount(parsed.data);
        current.current = parsed.data;
        setView("ready");
        setError(undefined);
        const nextName = same ? draft.current!.name : parsed.data.displayName;
        draft.current = { revision: parsed.data.revision, name: nextName };
      } else {
        draft.current = null;
        setView(
          response.status === 401 &&
            (body?.state === "anonymous" || body?.state === "invalid_session")
            ? body.state
            : response.status === 403 && body?.state === "unconfirmed"
              ? "unconfirmed"
              : response.status === 404 && body?.state === "missing"
                ? "missing"
                : "unavailable",
        );
      }
    } catch {
      if (mounted.current && run === generation.current && !fenced.current) {
        draft.current = null;
        setView("unavailable");
      }
    }
  }, []);
  useEffect(() => {
    mounted.current = true;
    fenced.current = !!storedSignout();
    void Promise.resolve().then(() => {
      if (mounted.current) setHydrated(true);
    });
    let timer: ReturnType<typeof setTimeout> | undefined;
    const recheck = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (document.visibilityState === "visible") void load();
      }, 0);
    };
    const visibility = () => {
      if (document.visibilityState === "hidden") {
        hide();
        // A fenced tab cannot start another read. Keep its sign-out/pending/
        // uncertain outcome instead of entering a loading state it cannot exit.
        if (!fenced.current && !logoutSent.current) setView("loading");
      } else recheck();
    };
    const remove = subscribeAccountEvents((type) => {
      if (type === "session_changed") {
        fenced.current = false;
        logoutSent.current = false;
        hide();
        recheck();
      } else {
        fenced.current = true;
        hide();
        setView("signed_out");
      }
    });
    const cookies = (window as unknown as { cookieStore?: CookieEvents })
      .cookieStore;
    const cookieChanged = (event: Event) => {
      const e = event as Event & {
        changed?: { name: string }[];
        deleted?: { name: string }[];
      };
      if (
        [...(e.changed ?? []), ...(e.deleted ?? [])].some((c) =>
          /^sb-enyfguwoqhcprqeuhain-auth-token(?:\.\d+)?$/.test(c.name),
        )
      )
        recheck();
    };
    window.addEventListener("focus", recheck);
    window.addEventListener("pageshow", recheck);
    window.addEventListener("popstate", recheck);
    document.addEventListener("visibilitychange", visibility);
    cookies?.addEventListener("change", cookieChanged);
    if (fenced.current)
      void Promise.resolve().then(() => {
        if (mounted.current) setView("signed_out");
      });
    else recheck();
    const interval = setInterval(recheck, 60_000);
    return () => {
      mounted.current = false;
      invalidate();
      clearTimeout(timer);
      clearInterval(interval);
      remove();
      window.removeEventListener("focus", recheck);
      window.removeEventListener("pageshow", recheck);
      window.removeEventListener("popstate", recheck);
      document.removeEventListener("visibilitychange", visibility);
      cookies?.removeEventListener("change", cookieChanged);
    };
  }, [hide, load, invalidate]);
  useEffect(() => {
    if (view === "ready" && name.current && draft.current)
      name.current.value = draft.current.name;
  }, [view, account]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const snapshot = current.current;
    if (
      writing.current ||
      logoutSent.current ||
      fenced.current ||
      !snapshot ||
      view !== "ready"
    )
      return;
    const value = name.current?.value;
    const invalid = displayNameError(value);
    setError(invalid);
    if (invalid) {
      name.current?.focus();
      return;
    }
    writing.current = true;
    setSaving(true);
    setMessage("");
    const run = ++generation.current;
    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;
    try {
      const response = await fetch(PROFILE_PATH, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: value,
          expectedUpdatedAt: snapshot.updatedAt,
          revision: snapshot.revision,
        }),
        signal: AbortSignal.any([abort.signal, AbortSignal.timeout(15_000)]),
      });
      const body: unknown = await response.json();
      if (!mounted.current || run !== generation.current || fenced.current)
        return;
      const data = body as { state?: unknown; account?: unknown };
      const parsed = accountSchema.safeParse(data?.account);
      if (
        response.status === 200 &&
        data?.state === "ready" &&
        parsed.success &&
        parsed.data.email === snapshot.email &&
        parsed.data.displayName === value
      ) {
        current.current = parsed.data;
        draft.current = {
          revision: parsed.data.revision,
          name: parsed.data.displayName,
        };
        setAccount(parsed.data);
        setMessage("Display name saved.");
      } else {
        hide();
        setView(
          response.status === 409 && data?.state === "conflict"
            ? "conflict"
            : "unavailable",
        );
      }
    } catch {
      if (mounted.current && run === generation.current && !fenced.current) {
        hide();
        setView("unavailable");
      }
    }
    if (mounted.current && !fenced.current) {
      writing.current = false;
      setSaving(false);
      requestAnimationFrame(() => feedback.current?.focus());
    }
  }
  async function logout() {
    if (logoutSent.current) return;
    logoutSent.current = true;
    fenced.current = true;
    hide();
    announceAccountEvent("logout_intent");
    setView("signing_out");
    try {
      const response = await fetch(LOGOUT_PATH, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        body: "{}",
        signal: AbortSignal.timeout(15_000),
      });
      const body: unknown = await response.json();
      const data = body as { state?: unknown; next?: unknown };
      if (
        response.status === 200 &&
        data?.next === "/login" &&
        (data.state === "signed_out" || data.state === "local_signed_out") &&
        Object.keys(data).length === 2
      ) {
        announceAccountEvent(data.state);
        window.location.replace("/login");
        return;
      }
    } catch {
      /* Lost acknowledgement: no retry and no claim that cookies cleared. */
    }
    if (mounted.current) {
      setView("uncertain");
      requestAnimationFrame(() => feedback.current?.focus());
    }
  }
  return (
    <div className="space-y-6">
      {mock && (
        <p className="rounded-control border border-border bg-surface-muted p-3 text-sm leading-relaxed text-primary">
          Local demonstration. Identity and profile data are mocked. Hosted
          account operations are disabled.
        </p>
      )}
      {view === "ready" && account ? (
        <>
          <dl className="space-y-3 rounded-control border border-border bg-background p-4">
            <div className="space-y-1">
              <dt className="text-sm text-muted">
                <T>{"Email address"}</T>
              </dt>
              <dd className="font-medium [overflow-wrap:anywhere]">
                {account.email}
              </dd>
            </div>
            <div>
              <dt className="sr-only">Email confirmation</dt>
              <dd className="text-sm font-semibold text-success">
                Email confirmed
              </dd>
            </div>
          </dl>
          <form
            action={PROFILE_PATH}
            method="post"
            aria-label="Edit your profile"
            aria-busy={saving}
            onSubmit={save}
            noValidate
            className="space-y-4"
          >
            <fieldset disabled={saving} className="min-w-0 space-y-4">
              <legend className="sr-only">Your display name</legend>
              <Input
                ref={name}
                id="account-display-name"
                name="displayName"
                label="Display name"
                autoComplete="nickname"
                maxLength={200}
                hint="Optional. Up to 100 characters, including Nepali and other languages."
                error={error}
              />
              <Button
                type="submit"
                className="w-full"
                isLoading={saving}
                loadingLabel="Saving name…"
              >
                <T>{"Save display name"}</T>
              </Button>
            </fieldset>
          </form>
          <div
            ref={feedback}
            role="status"
            aria-live="polite"
            tabIndex={-1}
            className="text-sm text-success"
          >
            {message}
          </div>
        </>
      ) : (
        <div
          ref={feedback}
          role="status"
          aria-live="polite"
          aria-atomic="true"
          aria-busy={view === "loading" || view === "signing_out"}
          tabIndex={-1}
          className="space-y-3 rounded-control border border-border bg-background p-4"
        >
          <h2 className="font-display text-2xl text-primary">
            <T>{copy[view === "ready" ? "unavailable" : view][0]}</T>
          </h2>
          <p className="leading-relaxed text-muted">
            {copy[view === "ready" ? "unavailable" : view][1]}
          </p>
        </div>
      )}
      {!hydrated && (
        <p className="text-sm text-muted">
          Enable JavaScript to verify and manage your account. If it is enabled,
          wait for the page to finish loading. No private information is
          embedded in this page.
        </p>
      )}
      <div className="flex flex-wrap gap-3 border-t border-border pt-5">
        <ButtonLink href="/login" variant="secondary" prefetch={false}>
          <T>{"Back to sign in"}</T>
        </ButtonLink>
        {["unavailable", "missing", "conflict"].includes(view) && (
          <Button variant="secondary" onClick={() => void load()}>
            <T>{"Reload account"}</T>
          </Button>
        )}
      </div>
      {!["anonymous", "signed_out"].includes(view) && (
        <div className="space-y-3 border-t border-border pt-5">
          <p className="text-sm leading-relaxed text-muted">
            Sign out of this browser session. Other devices are unaffected.
            Server revocation may be unavailable.
          </p>
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => void logout()}
            disabled={
              !hydrated ||
              view === "signing_out" ||
              view === "signed_out" ||
              view === "uncertain"
            }
          >
            <T>{"Sign out on this device"}</T>
          </Button>
        </div>
      )}
    </div>
  );
}
