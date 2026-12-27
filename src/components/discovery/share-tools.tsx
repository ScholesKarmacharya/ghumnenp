"use client";
import { T } from "@/components/discovery/locale";
import { useState } from "react";
import {
  canonicalShareUrl,
  selectedBriefText,
} from "@/features/discovery/sharing";
export function ShareTools({
  path,
  disabled = false,
}: {
  path: string;
  disabled?: boolean;
}) {
  const [include, setInclude] = useState(false);
  const [status, setStatus] = useState("");
  const url = canonicalShareUrl(path, include);
  async function copy() {
    try {
      if (!url) return;
      await navigator.clipboard.writeText(url);
      setStatus("Link copied. It contains only the preferences you selected.");
    } catch {
      setStatus(
        "Copy is unavailable. Select the clean link below and copy it manually.",
      );
    }
  }
  async function share() {
    try {
      if (!url) return;
      if (!navigator.share) {
        setStatus("Device sharing is unavailable. Copy the link instead.");
        return;
      }
      await navigator.share({ title: "Discover Nepal with Ghumne", url });
      setStatus(
        "The device share sheet was opened. Delivery is not confirmed.",
      );
    } catch {
      setStatus(
        "Sharing was cancelled or could not be completed. Nothing will be retried.",
      );
    }
  }
  return (
    <details className="rounded-control border border-border bg-surface p-3">
      <summary className="min-h-control cursor-pointer py-2 text-sm font-semibold text-primary">
        <T>{"Share this page"}</T>
      </summary>
      <div className="space-y-3 pt-2">
        <p className="text-sm leading-relaxed text-muted">
          Only a public link is shared. Unsaved filters, account data and
          contact details are excluded.
        </p>
        {path.includes("packages") && (
          <label className="flex min-h-control items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={include}
              onChange={(e) => {
                setInclude(e.currentTarget.checked);
                setStatus("");
              }}
              className="mt-1 size-4 shrink-0 accent-primary"
            />
            <span>
              Include applied trip preferences (including group size and
              requested dates). Prices may differ without them.
            </span>
          </label>
        )}
        {url ? (
          <>
            <label className="block text-sm font-medium">
              Clean public link
              <input
                readOnly
                value={url}
                className="home-planning-input"
                onFocus={(e) => e.currentTarget.select()}
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={disabled}
                onClick={() => void copy()}
                className="home-action bg-primary text-white disabled:opacity-50"
              >
                <T>{"Copy link"}</T>
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={() => void share()}
                className="home-action border border-border-strong text-primary disabled:opacity-50"
              >
                <T>{"Device share"}</T>
              </button>
              {!disabled && (
                <>
                  <a
                    className="home-text-link px-2"
                    target="_blank"
                    rel="noopener noreferrer"
                    href={`https://wa.me/?text=${encodeURIComponent(url)}`}
                  >
                    WhatsApp{" "}
                    <span className="sr-only">(opens external service)</span>
                  </a>
                  <a
                    className="home-text-link px-2"
                    target="_blank"
                    rel="noopener noreferrer"
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
                  >
                    Facebook{" "}
                    <span className="sr-only">(opens external service)</span>
                  </a>
                </>
              )}
            </div>
          </>
        ) : (
          <p className="text-sm text-muted">
            A safe public share link is not available for this route.
          </p>
        )}
        <p role="status" aria-live="polite" className="text-sm text-muted">
          {status}
        </p>
      </div>
    </details>
  );
}
export function BriefShare({ brief }: { brief: string }) {
  const [fields, setFields] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const available = [
    "Destination idea",
    "Starting hub",
    "Season preference",
    "Travelers",
    "Duration preference",
    "Total group budget preference",
    "Interests",
    "Requested departure",
    "Requested return",
    "Dates",
    "Group type preference",
  ].filter((key) =>
    brief.split("\n").some((line) => line.startsWith(`${key}:`)),
  );
  return (
    <details className="mt-4 border-t border-border pt-3">
      <summary className="min-h-control cursor-pointer py-2 font-semibold text-primary">
        Share selected brief preferences
      </summary>
      <p className="my-3 text-sm text-muted">
        Choose what to copy. Custom departure notes and contact details are
        excluded. Nothing is posted automatically.
      </p>
      <fieldset className="grid gap-2 sm:grid-cols-2">
        <legend className="sr-only">Brief fields to share</legend>
        {available.map((key) => (
          <label
            key={key}
            className="flex min-h-control items-center gap-2 text-sm"
          >
            <input
              type="checkbox"
              checked={fields.includes(key)}
              onChange={(e) => {
                const checked = e.currentTarget.checked;
                setFields((old) =>
                  checked ? [...old, key] : old.filter((f) => f !== key),
                );
              }}
              className="size-4 accent-primary"
            />
            {key}
          </label>
        ))}
      </fieldset>
      <button
        type="button"
        disabled={!fields.length}
        className="home-action mt-3 border border-border-strong text-primary disabled:opacity-50"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(
              selectedBriefText(brief, fields),
            );
            setStatus("Selected preferences copied. Nothing was sent.");
          } catch {
            setStatus("Copy unavailable. Download your brief instead.");
          }
        }}
      >
        Copy selected preferences
      </button>
      <p role="status" className="mt-2 text-sm text-muted">
        {status}
      </p>
    </details>
  );
}
