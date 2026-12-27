"use client";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { InquiryForm } from "@/components/packages/inquiry-form";
import { TripSplitPanel } from "@/components/v5/trip-split";
import { useSavedTrips } from "@/components/packages/saved-trips";
import { destinations } from "@/features/discovery/destinations";
import { canonicalShareUrl } from "@/features/discovery/sharing";
import { moneyFromNpr } from "@/features/search/query";
import {
  groupEstimate,
  type GroupDraft,
} from "@/features/experiences/together";
export function GroupWorkspace({
  group: g,
  change,
  disabled,
  onRemove,
}: {
  group: GroupDraft;
  change: (f: (g: GroupDraft) => GroupDraft) => boolean;
  disabled: boolean;
  onRemove: () => boolean;
}) {
  const { trips } = useSavedTrips();
  const [error, setError] = useState("");
  const [remove, setRemove] = useState(false);
  const estimate = groupEstimate(g);
  const saved = trips.flatMap((t) => {
    const url = canonicalShareUrl(t.href, true);
    if (!url) return [];
    const u = new URL(url);
    return /^\/agencies\/[a-z0-9-]+\/packages\/[a-z0-9-]+$/.test(u.pathname) &&
      t.id.length <= 100 &&
      t.title.length <= 100
      ? [{ id: t.id, title: t.title, href: u.pathname + u.search }]
      : [];
  });
  const sectionClass =
    "min-w-0 space-y-4 rounded-card border border-border bg-surface v4-panel p-5 sm:p-6";
  return (
    <div className="space-y-7">
      <div className="rounded-control bg-home-inset p-5 text-sm leading-relaxed text-muted">
        <strong className="text-primary">
          Private group planning · on this device only
        </strong>
        <p className="mt-2">
          No shared access, live members, messaging, payment collection or
          agency quotation delivery. Names below are your own planning aliases,
          not approved travelers.
        </p>
      </div>
      <div className="grid grid-cols-1 min-w-0 gap-6 lg:grid-cols-2">
        <section className={sectionClass}>
          <h2 className="font-display text-heading text-primary">
            Proposed itinerary & requirements
          </h2>
          <form
            data-device-local-form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              change((p) => ({
                ...p,
                itinerary: String(f.get("itinerary") ?? ""),
                requirements: String(f.get("requirements") ?? ""),
              }));
            }}
          >
            <fieldset disabled={disabled} className="space-y-4">
              <label className="block text-sm font-semibold">
                Itinerary notes
                <textarea
                  name="itinerary"
                  aria-label="Itinerary notes"
                  rows={6}
                  maxLength={2000}
                  className="home-planning-input"
                  defaultValue={g.itinerary}
                />
              </label>
              <label className="block text-sm font-semibold">
                Trip requirements
                <textarea
                  name="requirements"
                  aria-label="Trip requirements"
                  rows={3}
                  maxLength={1000}
                  className="home-planning-input"
                  defaultValue={g.requirements}
                />
              </label>
              <Button type="submit" variant="secondary">
                Save itinerary notes locally
              </Button>
            </fieldset>
          </form>
        </section>
        <section className={sectionClass}>
          <h2 className="font-display text-heading text-primary">
            Planning names
          </h2>
          <p className="text-sm text-muted">
            Private aliases only, one per line. This does not invite people,
            verify identities or create membership.
          </p>
          <ul className="space-y-2 text-sm">
            {g.members.map((m, i) => (
              <li
                key={`${i}-${m}`}
                className="rounded-control bg-home-inset px-4 py-3"
              >
                {m} · local planning name
              </li>
            ))}
          </ul>
          <form
            data-device-local-form
            onSubmit={(e) => {
              e.preventDefault();
              const names = String(
                new FormData(e.currentTarget).get("members") ?? "",
              )
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean);
              if (
                !names.length ||
                names.length > g.maxGroup ||
                names.some((n) => n.length > 40)
              ) {
                setError(
                  `Use 1–${g.maxGroup} aliases of at most 40 characters each.`,
                );
                return;
              }
              setError("");
              change((p) => ({ ...p, members: names }));
            }}
          >
            <fieldset disabled={disabled} className="space-y-3">
              <label className="block text-sm font-semibold">
                Edit local aliases
                <textarea
                  name="members"
                  aria-label="Edit local aliases"
                  maxLength={900}
                  rows={4}
                  className="home-planning-input"
                  defaultValue={g.members.join("\n")}
                  aria-invalid={!!error || undefined}
                  aria-describedby={error ? "members-error" : undefined}
                />
              </label>
              {error && (
                <p
                  id="members-error"
                  role="alert"
                  className="text-sm text-danger"
                >
                  {error}
                </p>
              )}
              <Button type="submit" variant="secondary">
                Save planning names
              </Button>
            </fieldset>
          </form>
        </section>
        <section className={sectionClass}>
          <h2 className="font-display text-heading text-primary">
            Package shortlist & personal vote
          </h2>
          <p className="text-sm text-muted">
            Reuse saved package references only. Eligibility and availability
            must be checked again when inventory is activated. No live package
            offers are connected.
          </p>
          {g.packages.length ? (
            <ul className="space-y-3">
              {g.packages.map((p) => (
                <li key={p.id} className="border-b border-border pb-3">
                  <Link href={p.href} className="home-text-link">
                    {p.title}
                  </Link>
                  <p className="text-sm text-muted">
                    Saved reference · not a confirmed offer
                  </p>
                  <div className="mt-2 flex flex-wrap gap-3">
                    <Button
                      variant={g.packageVote === p.id ? "primary" : "secondary"}
                      disabled={disabled}
                      aria-pressed={g.packageVote === p.id}
                      onClick={() =>
                        change((d) => ({
                          ...d,
                          packageVote: d.packageVote === p.id ? "" : p.id,
                        }))
                      }
                    >
                      My local preference
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={disabled}
                      onClick={() =>
                        change((d) => ({
                          ...d,
                          packages: d.packages.filter((a) => a.id !== p.id),
                          packageVote:
                            d.packageVote === p.id ? "" : d.packageVote,
                        }))
                      }
                    >
                      Remove package reference
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">
              No saved package reference has been added to this plan.
            </p>
          )}
          {saved.length ? (
            <label className="block text-sm font-semibold">
              Add a saved package reference
              <select
                className="home-planning-input"
                value=""
                disabled={disabled || g.packages.length >= 4}
                aria-label="Add a saved package reference"
                onChange={(e) => {
                  const t = saved.find((s) => s.id === e.target.value);
                  if (t && !g.packages.some((p) => p.id === t.id))
                    change((d) => ({ ...d, packages: [...d.packages, t] }));
                }}
              >
                <option value="">Choose from saved references</option>
                {saved
                  .filter((s) => !g.packages.some((p) => p.id === s.id))
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
              </select>
            </label>
          ) : (
            <Link href="/saved" className="home-text-link">
              Review saved packages
            </Link>
          )}
          <p className="text-sm text-muted">
            Maximum four references. Your vote is one device-local preference;
            it is not a group poll.
          </p>
          <Link href="/packages/compare" className="home-text-link">
            Open package comparison
          </Link>
        </section>
        <section className={sectionClass}>
          <h2 className="font-display text-heading text-primary">
            Destination planning preferences
          </h2>
          <label className="block text-sm font-semibold">
            Add a destination idea
            <select
              value=""
              className="home-planning-input"
              disabled={disabled || g.shortlist.length >= 4}
              aria-label="Add a destination idea"
              onChange={(e) => {
                const id = e.target.value as GroupDraft["shortlist"][number];
                if (id && !g.shortlist.includes(id))
                  change((p) => ({ ...p, shortlist: [...p.shortlist, id] }));
              }}
            >
              <option value="">Choose an existing guide</option>
              {destinations
                .filter(
                  (d) =>
                    !g.shortlist.includes(
                      d.slug as GroupDraft["shortlist"][number],
                    ),
                )
                .map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name}
                  </option>
                ))}
            </select>
          </label>
          <ul className="space-y-3">
            {g.shortlist.map((id) => (
              <li key={id} className="space-y-2 border-b border-border pb-3">
                <Link href={`/destinations/${id}`} className="home-text-link">
                  {destinations.find((d) => d.slug === id)?.name}
                </Link>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant={g.vote === id ? "primary" : "secondary"}
                    aria-pressed={g.vote === id}
                    disabled={disabled}
                    onClick={() =>
                      change((p) => ({ ...p, vote: p.vote === id ? "" : id }))
                    }
                  >
                    My destination preference
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={disabled}
                    onClick={() =>
                      change((p) => ({
                        ...p,
                        shortlist: p.shortlist.filter((s) => s !== id),
                        vote: p.vote === id ? "" : p.vote,
                      }))
                    }
                  >
                    Remove idea
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          {!g.shortlist.length && (
            <p className="text-sm text-muted">
              No destination ideas shortlisted.
            </p>
          )}
          <p className="text-sm text-muted">
            These are editorial guides, not available packages. Only your
            preference is recorded.
          </p>
        </section>
        <section className={`${sectionClass} lg:col-span-2`}>
          <h2 className="font-display text-heading text-primary">
            Estimated group expenses
          </h2>
          <p className="text-sm leading-relaxed text-muted">
            Enter your own rough amounts. This simple planning split does not
            use or alter marketplace package-pricing rules. No charges, fees or
            quotes are inferred.
          </p>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <p className="text-sm text-muted">Entered group estimate</p>
              <p className="mt-1 text-xl font-semibold text-primary">
                {format(estimate.totalMinor)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted">Estimated per planning name</p>
              <p className="mt-1 text-xl font-semibold text-primary">
                {format(estimate.perPersonMinor)}
              </p>
            </div>
            <p className="text-sm text-muted">
              Split across {g.members.length} planning name(s). Rounded up to
              the next paisa; not a payment request.
            </p>
          </div>
          <form
            data-device-local-form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const expenses = [0, 1, 2, 3].flatMap((i) => {
                const label = String(f.get(`label-${i}`) ?? "").trim();
                const raw = String(f.get(`amount-${i}`) ?? "").trim();
                if (!label && !raw) return [];
                return [{ label, amountMinor: moneyFromNpr(raw) ?? -1 }];
              });
              change((p) => ({ ...p, expenses }));
            }}
          >
            <fieldset disabled={disabled} className="space-y-4">
              <legend className="sr-only">
                Local expense estimate entries
              </legend>
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="grid grid-cols-1 min-w-0 gap-3 sm:grid-cols-2"
                >
                  <label className="text-sm font-semibold">
                    Expense {i + 1} label
                    <input
                      name={`label-${i}`}
                      maxLength={60}
                      className="home-planning-input"
                      defaultValue={g.expenses[i]?.label ?? ""}
                    />
                  </label>
                  <label className="text-sm font-semibold">
                    Estimated NPR amount {i + 1}
                    <input
                      name={`amount-${i}`}
                      type="number"
                      min={0}
                      max={1000000}
                      step="0.01"
                      className="home-planning-input"
                      defaultValue={
                        g.expenses[i] ? g.expenses[i].amountMinor / 100 : ""
                      }
                    />
                  </label>
                </div>
              ))}
              <Button type="submit" variant="secondary">
                Save local expense estimate
              </Button>
            </fieldset>
          </form>
        </section>
      </div>
      <TripSplitPanel groupId={g.id} members={g.members} disabled={disabled} />
      <section className={sectionClass}>
        <h2 className="font-display text-heading text-primary">
          Agency quotation request · private draft
        </h2>
        <p className="text-sm text-muted">
          Prepare wording for a future agency conversation. No agency is
          selected and nothing can be sent. This form&apos;s contact fields stay
          in page memory and are not saved with the group.
        </p>
        <InquiryForm
          packageTitle={`Private group planning idea: ${g.title}`}
          agencyName="No agency selected"
          initialTravelers={g.members.length}
          initialStartsOn={g.start}
        />
      </section>
      <details className="border-t border-border pt-5">
        <summary className="min-h-control cursor-pointer py-3 text-sm font-semibold text-muted">
          Remove this private trip draft
        </summary>
        <p className="my-3 text-sm text-muted">
          This removes only the selected plan, local simulated request, aliases
          and estimates. It does not cancel a real trip or delete a hosted
          membership.
        </p>
        <Button variant="secondary" onClick={() => setRemove(!remove)}>
          Review draft removal
        </Button>
        {remove && (
          <div className="mt-4 flex flex-wrap gap-3">
            <Button disabled={disabled} onClick={() => onRemove()}>
              Confirm removal of this draft
            </Button>
            <Button variant="secondary" onClick={() => setRemove(false)}>
              Cancel
            </Button>
          </div>
        )}
      </details>
    </div>
  );
}
function format(minor: number) {
  return new Intl.NumberFormat("en-NP", {
    style: "currency",
    currency: "NPR",
  }).format(minor / 100);
}
