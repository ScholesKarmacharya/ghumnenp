"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { T } from "@/components/discovery/locale";
import { Button } from "@/components/ui/button";
export const experienceLinks = [
  ["/discover", "Discover"],
  ["/passport", "Passport"],
  ["/challenge", "Challenge"],
  ["/together", "Together"],
] as const;
export function ExperienceHeading({
  name,
  title,
  description,
  children,
}: {
  name: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <header className="flex min-w-0 flex-col justify-between gap-5 border-b border-border pb-8 md:flex-row md:items-end">
      <div className="max-w-2xl space-y-3">
        <p className="text-sm font-semibold tracking-wide text-muted">
          Ghumne {name}
        </p>
        <h1 className="font-display text-title text-primary">
          <T>{title}</T>
        </h1>
        <p className="max-w-reading leading-relaxed text-muted">
          {description}
        </p>
      </div>
      {children}
    </header>
  );
}
export function LocalNotice({ children }: { children?: ReactNode }) {
  return (
    <aside
      aria-label="Device-local feature information"
      className="border-l-4 border-terracotta bg-home-inset px-4 py-3 text-sm leading-relaxed text-muted"
    >
      {children ??
        "Private to this browser; not synced or verified. Shared-browser users can read these records. Avoid sensitive details."}
    </aside>
  );
}
export function LocalFeedback({
  ready,
  error,
  notice,
}: {
  ready: boolean;
  error: string;
  notice: string;
}) {
  return (
    <>
      <p role="status" className="text-sm leading-relaxed text-primary">
        {!ready ? "Loading this device's records…" : notice}
      </p>
      {error && (
        <p
          role="alert"
          className="rounded-control border border-danger bg-danger-surface p-4 text-sm text-danger"
        >
          {error}
        </p>
      )}
    </>
  );
}
export function ResetLocal({
  onReset,
  label,
}: {
  onReset: () => void;
  label: string;
}) {
  const [confirm, setConfirm] = useState(false);
  return (
    <details className="border-t border-border pt-5 text-sm">
      <summary className="min-h-control cursor-pointer py-3 font-semibold text-muted">
        <T>Device data controls</T>
      </summary>
      <p className="mb-3 text-muted">
        Clear only {label} from this browser. This cannot be undone or restored
        from an account.
      </p>
      {!confirm ? (
        <Button variant="secondary" onClick={() => setConfirm(true)}>
          Review local reset
        </Button>
      ) : (
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={() => {
              onReset();
              setConfirm(false);
            }}
          >
            Confirm local reset
          </Button>
          <Button variant="secondary" onClick={() => setConfirm(false)}>
            Cancel
          </Button>
        </div>
      )}
    </details>
  );
}
export function Stat({
  label,
  value,
  detail,
}: {
  label: string;
  value: string | number;
  detail?: string;
}) {
  return (
    <div className="min-w-0 border-l border-border pl-4">
      <p className="font-display text-3xl text-primary">{value}</p>
      <p className="mt-1 text-sm font-semibold text-muted">
        <T>{label}</T>
      </p>
      {detail && <p className="mt-1 text-sm text-muted">{detail}</p>}
    </div>
  );
}
export function ExperienceTabs({
  active,
  links,
}: {
  active: string;
  links: readonly (readonly [string, string])[];
}) {
  return (
    <nav aria-label="Feature sections">
      <ul className="flex flex-wrap gap-2">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link
              className={`home-filter inline-flex items-center ${active === href ? "bg-primary! text-white" : ""}`}
              href={href}
              aria-current={active === href ? "page" : undefined}
            >
              <T>{label}</T>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
export const passportLinks = [
  ["/passport", "Overview"],
  ["/passport/collection", "Stamp collection"],
  ["/passport/collect", "Collect a Stamp"],
  ["/passport/districts", "Explore districts"],
  ["/passport/memories/new", "Add a memory"],
  ["/passport/achievements", "Achievements"],
] as const;
