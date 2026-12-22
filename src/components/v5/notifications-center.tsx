"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/choice";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Icon } from "@/components/home/icon";
import {
  notificationKinds,
  type NotificationKind,
  type NotificationPreferences,
} from "@/features/v5/notifications";
import { useNotifications } from "./use-notifications";

const KIND_LABELS: Record<NotificationKind, string> = {
  packages: "Package alerts",
  together: "Together updates",
  challenge: "Challenge reminders",
  passport: "Passport updates",
  journal: "Journal memories",
};

type Filter = "all" | "unread" | NotificationKind;

export function NotificationsCenter() {
  const {
    ready,
    items,
    unreadCount,
    quiet,
    preferences,
    readIds,
    markRead,
    markAllRead,
    dismiss,
    savePreferences,
  } = useNotifications();
  const [filter, setFilter] = useState<Filter>("all");
  const [notice, setNotice] = useState("");

  const filtered =
    filter === "all"
      ? items
      : filter === "unread"
        ? items.filter((item) => !readIds.has(item.id))
        : items.filter((item) => item.kind === filter);

  function submitPreferences(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const enabled = Object.fromEntries(
      notificationKinds.map((kind) => [
        kind,
        data.get(`kind-${kind}`) === "on",
      ]),
    ) as Record<NotificationKind, boolean>;
    const next: NotificationPreferences = {
      enabled,
      frequency: String(data.get("frequency") ?? "instant") as
        "instant" | "daily" | "weekly",
      quietStart: String(data.get("quietStart") ?? ""),
      quietEnd: String(data.get("quietEnd") ?? ""),
    };
    savePreferences(next);
    setNotice("Alert preferences saved on this device.");
  }

  if (!ready) {
    return <p className="text-muted">Preparing your alerts…</p>;
  }

  const tabs: { value: Filter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "unread", label: "Unread" },
    ...notificationKinds.map((kind) => ({
      value: kind as Filter,
      label: KIND_LABELS[kind],
    })),
  ];

  return (
    <div className="space-y-8">
      {notice && (
        <p
          role="status"
          className="rounded-control border border-border bg-home-inset px-4 py-3 text-sm text-primary"
        >
          {notice}
        </p>
      )}
      {quiet && (
        <p
          role="status"
          className="rounded-control border border-border bg-home-inset px-4 py-3 text-sm text-muted"
        >
          Quiet hours are on ({preferences.quietStart}–{preferences.quietEnd}
          ). Alerts stay in this inbox and the bell count pauses until then.
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter notifications"
          className="flex flex-wrap gap-2"
        >
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={filter === tab.value}
              onClick={() => setFilter(tab.value)}
              className={`inline-flex min-h-control items-center rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                filter === tab.value
                  ? "border-primary bg-primary font-semibold text-white"
                  : "border-border-strong bg-surface text-foreground hover:border-primary"
              }`}
            >
              {tab.label}
              {tab.value === "unread" && unreadCount > 0 && (
                <span
                  aria-hidden="true"
                  className="ml-2 rounded-pill bg-scarlet px-1.5 text-xs font-bold text-white"
                >
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
        </div>
        {items.length > 0 && (
          <Button type="button" variant="secondary" onClick={markAllRead}>
            Mark all as read
          </Button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-card border border-dashed border-border-strong/70 bg-surface/70 p-8 text-center sm:p-12">
          <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-primary text-white">
            <Icon name="bell" className="size-7" />
          </span>
          <h2 className="font-display text-2xl font-semibold text-primary">
            {filter === "unread" ? "All caught up" : "No alerts here yet"}
          </h2>
          <p className="mx-auto mt-2 max-w-md leading-relaxed text-muted">
            Alerts appear from your own activity — journal anniversaries, daily
            challenges, passport milestones and upcoming trips.
          </p>
          <Link href="/challenge" className="home-text-link mt-4">
            Go to today’s challenge
            <Icon name="arrow" className="size-4" />
          </Link>
        </div>
      ) : (
        <ul className="space-y-2">
          {filtered.map((item) => {
            const read = readIds.has(item.id);
            return (
              <li
                key={item.id}
                className={`flex items-start justify-between gap-3 rounded-card border p-4 ${
                  read
                    ? "border-border bg-surface"
                    : "border-primary/40 bg-home-inset"
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold tracking-wide text-muted uppercase">
                    {KIND_LABELS[item.kind]}
                    {item.source === "fixture" && " · Development fixture"}
                    {" · "}
                    {item.createdAt.slice(0, 10)}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-semibold text-primary">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    {item.body}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <Link
                      href={item.href}
                      onClick={() => markRead(item.id)}
                      className="home-text-link"
                    >
                      Open
                    </Link>
                    {!read && (
                      <Button
                        type="button"
                        variant="ghost"
                        className="px-2 text-sm"
                        onClick={() => markRead(item.id)}
                      >
                        Mark as read
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      className="px-2 text-sm"
                      onClick={() => dismiss(item.id)}
                    >
                      Dismiss
                    </Button>
                  </div>
                </div>
                {!read && (
                  <span
                    aria-label="Unread"
                    className="mt-1.5 size-2.5 shrink-0 rounded-full bg-scarlet"
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}

      <form
        onSubmit={submitPreferences}
        aria-label="Notification preferences"
        className="space-y-5 rounded-card border border-border bg-surface p-5 shadow-card sm:p-6"
      >
        <h2 className="font-display text-2xl font-semibold text-primary">
          Alert preferences
        </h2>
        <fieldset>
          <legend className="mb-2 font-medium">Categories</legend>
          <div className="grid gap-1 sm:grid-cols-2">
            {notificationKinds.map((kind) => (
              <Checkbox
                key={kind}
                id={`pref-${kind}`}
                name={`kind-${kind}`}
                label={KIND_LABELS[kind]}
                defaultChecked={preferences.enabled[kind]}
              />
            ))}
          </div>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-3">
          <Select
            id="pref-frequency"
            name="frequency"
            label="Frequency"
            defaultValue={preferences.frequency}
            hint="Saved on this device. Live delivery scheduling arrives with accounts."
          >
            <option value="instant">As they happen</option>
            <option value="daily">Daily digest</option>
            <option value="weekly">Weekly digest</option>
          </Select>
          <Input
            id="pref-quiet-start"
            name="quietStart"
            type="time"
            label="Quiet hours from"
            defaultValue={preferences.quietStart}
          />
          <Input
            id="pref-quiet-end"
            name="quietEnd"
            type="time"
            label="Quiet hours until"
            hint="Leave both blank for no quiet hours."
            defaultValue={preferences.quietEnd}
          />
        </div>
        <Button type="submit">Save preferences</Button>
      </form>
    </div>
  );
}
