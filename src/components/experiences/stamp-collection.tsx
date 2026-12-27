"use client";
import Link from "next/link";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { usePassport, MemoryList } from "./passport";
import { usePersonalPassport, usePassportClaims } from "./passport-personal-ui";
import {
  stampRegistry,
  stampIdentity,
  passportCountry,
  stampSources,
} from "@/features/experiences/stamp-registry";
import { provinces, districtById } from "@/features/experiences/districts";
import {
  collectionProgress,
  claimDemonstration,
} from "@/features/experiences/passport-personal";
import { setDistrictStatus } from "@/features/experiences/passport";
import { DistrictStamp } from "./district-stamp";
import {
  ExperienceHeading,
  ExperienceTabs,
  LocalNotice,
  LocalFeedback,
  Stat,
  ResetLocal,
} from "./shared";
import { ExperienceDialog } from "./experience-dialog";
const links = [
  ["/passport", "My Passport"],
  ["/passport/collection", "Stamp collection"],
  ["/passport/collect", "Collect a Stamp"],
  ["/passport/districts", "Explore districts"],
  ["/passport/achievements", "Achievements"],
] as const;
export function StampAlbum() {
  const store = usePassport(),
    personal = usePersonalPassport(),
    claims = usePassportClaims();
  const summary = collectionProgress(
    store.data,
    claims.data,
    personal.data.profile?.id,
  );
  const [term, setTerm] = useState(""),
    [province, setProvince] = useState(""),
    [collection, setCollection] = useState(""),
    [status, setStatus] = useState("");
  const visible = stampRegistry.filter(
    (s) =>
      (s.name + " " + (districtById(s.id)?.aliases ?? ""))
        .toLowerCase()
        .includes(term.trim().toLowerCase()) &&
      (!province || s.province === province) &&
      (!collection || s.collection === collection) &&
      (!status ||
        (status === "collected"
          ? summary.visited.includes(s.id)
          : status === "wishlist"
            ? store.data.wishlist.includes(s.id)
            : !summary.visited.includes(s.id))),
  );
  const latest = [
    ...store.data.memories.map((m) => ({ id: m.district, date: m.date })),
    ...claims.data.claims
      .filter((c) => c.traveler === personal.data.profile?.id)
      .flatMap((c) => c.districts.map((id) => ({ id, date: c.date }))),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((v, i, a) => a.findIndex((s) => s.id === v.id) === i)
    .slice(0, 3);
  return (
    <div className="space-y-7">
      <ExperienceHeading
        name="Passport"
        title="Your Nepal stamp collection."
        description="One permanent design for every district. A new memory for every return."
      />
      <ExperienceTabs active="/passport/collection" links={links} />
      <LocalNotice>
        Self-recorded and agency-demonstration stamps are local collectibles.
        Verified stamps: 0. Location and agency verification are not connected.
      </LocalNotice>
      <LocalFeedback {...store} />
      {(claims.error || personal.error) && (
        <p role="alert" className="text-sm text-danger">
          Some private Passport details or demonstration claims could not be
          read. Open Collect a Stamp or Edit Passport to review the affected
          records; nothing was overwritten.
        </p>
      )}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Districts explored" value={`${summary.districts}/77`} />
        <Stat label="Provinces explored" value={`${summary.provinces}/7`} />
        <Stat label="Dated district visits" value={summary.visitRecords} />
        <Stat label="Verified stamps" value={0} />
      </div>
      <progress
        value={summary.districts}
        max={77}
        aria-label="Stamp collection progress"
        className="h-2 w-full accent-primary"
      />
      {latest.length > 0 && (
        <section>
          <h2 className="font-display text-heading text-primary">
            Latest collected stamps
          </h2>
          <ul className="mt-3 flex flex-wrap gap-3">
            {latest.map((s) => (
              <li key={s.id}>
                <Link
                  className="home-filter inline-flex flex-wrap items-center gap-2"
                  href={`/passport/collection/${s.id}`}
                >
                  {stampIdentity(s.id)!.name}
                  <time className="text-sm text-muted">{s.date}</time>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <form
        method="dialog"
        data-device-local-form
        aria-label="Stamp collection filters"
        onSubmit={(e) => e.preventDefault()}
        className="grid grid-cols-1 gap-4 rounded-card border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <fieldset
          disabled={!store.ready || !personal.ready || !claims.ready}
          className="contents"
        >
          <legend className="sr-only">Stamp collection filters</legend>
          <label className="font-semibold">
            Search district stamps
            <input
              className="home-planning-input"
              type="search"
              maxLength={80}
              value={term}
              onChange={(e) => setTerm(e.target.value)}
            />
          </label>
          <label className="font-semibold">
            Province
            <select
              className="home-planning-input"
              value={province}
              onChange={(e) => setProvince(e.target.value)}
            >
              <option value="">All provinces</option>
              {provinces.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label className="font-semibold">
            Geographic collection
            <select
              className="home-planning-input"
              value={collection}
              onChange={(e) => setCollection(e.target.value)}
            >
              <option value="">All collections</option>
              <option value="mountain">Himalayan · mountain</option>
              <option value="hill">Hilly · oval</option>
              <option value="terai">Terai · rectangle</option>
            </select>
          </label>
          <label className="font-semibold">
            Collection status
            <select
              className="home-planning-input"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All stamps</option>
              <option value="collected">Collected</option>
              <option value="uncollected">Uncollected</option>
              <option value="wishlist">Wishlist</option>
            </select>
          </label>
          <Button
            variant="ghost"
            onClick={() => {
              setTerm("");
              setProvince("");
              setCollection("");
              setStatus("");
            }}
          >
            Clear collection filters
          </Button>
        </fieldset>
      </form>
      <p role="status" className="text-sm text-muted">
        {visible.length} of 77 district stamps shown · repeated visits never
        increase the unique district count.
      </p>
      {visible.length ? (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((s) => (
            <li
              key={s.id}
              className="min-w-0 rounded-card border border-border bg-surface"
            >
              <Link
                className="block rounded-card p-3"
                href={`/passport/collection/${s.id}`}
              >
                <DistrictStamp
                  identity={s}
                  country={passportCountry}
                  collected={summary.visited.includes(s.id)}
                />
                <h2 className="mt-2 font-semibold text-primary [overflow-wrap:anywhere]">
                  {s.name}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {s.provinceName} ·{" "}
                  {summary.visited.includes(s.id)
                    ? summary.demoDistricts.includes(s.id)
                      ? "Collected · demonstration"
                      : "Collected · self-recorded"
                    : store.data.wishlist.includes(s.id)
                      ? "On your wishlist"
                      : "Not collected"}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-control border border-dashed border-border-strong p-5">
          No stamps match these filters. Clear the filters to explore all 77
          districts.
        </p>
      )}
      <details className="border-t border-border pt-4 text-sm text-muted">
        <summary className="min-h-control cursor-pointer">
          How geographical collections are assigned
        </summary>
        <p className="mt-3">
          This uses district-level ecological belts, not uniform terrain or GPS
          boundaries. Mountain, Hill and Terai map to mountain, oval and
          rectangle templates. Kaski is classified Hill. Names and colors are
          fixed in design version NP-1.0.0.
        </p>
        {stampSources.map((s) => (
          <a
            key={s.id}
            href={s.url}
            className="home-text-link mt-3 block"
            target="_blank"
            rel="noopener noreferrer"
          >
            {s.id} · {s.locator} (new tab)
          </a>
        ))}
      </details>
    </div>
  );
}
export function StampDetail({ id }: { id: string }) {
  const store = usePassport(),
    personal = usePersonalPassport(),
    claims = usePassportClaims(),
    stamp = stampIdentity(id)!;
  const summary = collectionProgress(
      store.data,
      claims.data,
      personal.data.profile?.id,
    ),
    memories = store.data.memories.filter((m) => m.district === id),
    own = claims.data.claims.filter(
      (c) =>
        c.traveler === personal.data.profile?.id && c.districts.includes(id),
    );
  const dates = [
    ...memories.map((m) => m.date),
    ...own.map((c) => c.date),
  ].sort();
  return (
    <div className="space-y-7">
      <ExperienceHeading
        name="Passport"
        title={`${stamp.name}, in your story.`}
        description={`${stamp.provinceName} Province · permanent ${stamp.shape} stamp · ${stamp.designVersion}`}
      />
      <ExperienceTabs active="/passport/collection" links={links} />
      <LocalNotice>
        Recreational collectible. No verified district entitlement is issued by
        this page.
      </LocalNotice>
      <LocalFeedback {...store} />
      <section className="grid grid-cols-1 gap-6 rounded-card border border-border bg-surface p-5 md:grid-cols-2">
        <div className="mx-auto w-full max-w-sm">
          <DistrictStamp
            identity={stamp}
            country={passportCountry}
            collected={summary.visited.includes(id)}
          />
        </div>
        <div className="space-y-4">
          <h2 className="font-display text-heading text-primary">
            {summary.visited.includes(id)
              ? "Part of your collection"
              : "A place still to collect"}
          </h2>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="font-semibold">Verification status</dt>
              <dd>
                {own.length
                  ? "Agency workflow demonstration — not verified"
                  : summary.visited.includes(id)
                    ? "Self-recorded — not verified"
                    : "No visit recorded"}
              </dd>
            </div>
            <div>
              <dt className="font-semibold">First recorded collection date</dt>
              <dd>{dates[0] ?? "Not recorded"}</dd>
            </div>
            <div>
              <dt className="font-semibold">Travel history</dt>
              <dd>
                {memories.length + own.length} dated local visit record(s).
                Manual status changes do not create a dated trip.
              </dd>
            </div>
          </dl>
          <Link
            href={`/passport/memories/new?district=${id}`}
            className="home-action bg-primary text-white"
          >
            Record a visit
          </Link>
          <Button
            variant="secondary"
            disabled={!store.ready || !!store.error}
            onClick={() =>
              store.update((p) =>
                setDistrictStatus(
                  p,
                  id,
                  p.wishlist.includes(id) ? "unvisited" : "wishlist",
                ),
              )
            }
          >
            {store.data.wishlist.includes(id)
              ? "Remove from wishlist"
              : "Add to wishlist"}
          </Button>
          <Link
            className="home-text-link block"
            href={`/passport/districts/${id}`}
          >
            Explore district and destination options →
          </Link>
        </div>
      </section>
      {own.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-heading">
            Demonstration travel history
          </h2>
          {own.map((c) => (
            <p key={c.booking} className="text-sm text-muted">
              {c.date} · completed itinerary demonstration · not agency
              verification
            </p>
          ))}
        </section>
      )}
      <section className="space-y-4">
        <h2 className="font-display text-heading">Travel memories</h2>
        <MemoryList
          memories={memories}
          ready={store.ready && !store.error}
          onRemove={(memoryId) =>
            store.update((p) => ({
              ...p,
              memories: p.memories.filter((m) => m.id !== memoryId),
            }))
          }
        />
      </section>
    </div>
  );
}
const claimMessages: Record<string, string> = {
  invalid:
    "This demonstration code is invalid. Check the code without retrying automatically.",
  expired: "This demonstration code has expired. No stamp was collected.",
  "already-collected":
    "This demonstration entitlement was already collected. No duplicate stamp or visit was added.",
  "wrong-traveler": "This code belongs to a different demonstration traveler.",
  "ineligible-booking":
    "This demonstration itinerary is not eligible: completion is required.",
  success: "Demonstration claim saved. No verified credential was issued.",
};
export function CollectStamp({
  development = false,
}: {
  development?: boolean;
}) {
  const store = usePassportClaims(),
    personal = usePersonalPassport();
  const [code, setCode] = useState(""),
    [status, setStatus] = useState(""),
    [revealed, setRevealed] = useState<string[]>([]),
    [pending, setPending] = useState(false),
    [open, setOpen] = useState(false);
  const locked = useRef(false);
  async function collect() {
    if (locked.current || !personal.data.profile) return;
    locked.current = true;
    setPending(true);
    let outcome = "invalid",
      ids: string[] = [];
    const ok = await store.exclusive((c) => {
      const result = claimDemonstration(
        c,
        code,
        personal.data.profile!.id,
        Date.now(),
      );
      outcome = result.state;
      if (outcome === "success")
        ids = result.data.claims.at(-1)?.districts ?? [];
      return result.data;
    });
    setStatus(ok ? outcome : "save-failed");
    if (ok && outcome === "success") {
      setRevealed(ids);
      setOpen(true);
    }
    setPending(false);
    locked.current = false;
  }
  return (
    <div className="space-y-7">
      <ExperienceHeading
        name="Passport"
        title="A new place, collected."
        description="Record a personal journey now. Verified collection will follow separately reviewed backend integration."
      />
      <ExperienceTabs active="/passport/collect" links={links} />
      <LocalNotice>
        No booking, agency credential, camera or location verification is
        active. Self-recorded visits never qualify for verified travel rewards.
      </LocalNotice>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className="space-y-4 rounded-card border border-border bg-surface p-5">
          <h2 className="font-display text-heading">Self-recorded stamp</h2>
          <p className="text-muted">
            A previous journey, an independent visit, a place you want to
            remember.
          </p>
          <Link
            className="home-action bg-primary text-white"
            href="/passport/memories/new"
          >
            Record a self-recorded visit
          </Link>
        </section>
        <section className="space-y-4 rounded-card border border-border bg-home-inset p-5">
          <h2 className="font-display text-heading">Location-checked stamp</h2>
          <p className="text-muted">
            Future optional, temporary location consent and approved-boundary
            validation. GPS alone cannot prove a completed trip.
          </p>
          <p className="text-sm font-semibold">
            Unavailable · no location permission requested
          </p>
        </section>
        <section className="space-y-4 rounded-card border border-border bg-home-inset p-5">
          <h2 className="font-display text-heading">Agency-verified stamp</h2>
          <p className="text-muted">
            Future authorized completion, traveler-bound entitlement and server
            validation. Booking alone does not issue a stamp.
          </p>
          <p className="text-sm font-semibold">Live verification unavailable</p>
          {development && (
            <Link className="home-text-link" href="/ui-preview/passport-trip">
              Open controlled trip-completion demonstration
            </Link>
          )}
        </section>
      </div>
      {development ? (
        <section className="mx-auto max-w-2xl space-y-5 rounded-card border border-border bg-surface p-5 sm:p-8">
          <h2 className="font-display text-heading">
            Try a demonstration collection code
          </h2>
          <p className="text-sm text-muted">
            Manual local flow only. Codes here are not genuine credentials and
            never contact an agency.
          </p>
          {!personal.data.profile ? (
            <Link className="home-text-link" href="/passport/create">
              Create a device-local passport first
            </Link>
          ) : (
            <form
              method="dialog"
              data-device-local-form
              onSubmit={(e) => {
                e.preventDefault();
                void collect();
              }}
              className="space-y-4"
            >
              <label className="block font-semibold">
                Demonstration collection code
                <input
                  className="home-planning-input"
                  autoComplete="off"
                  maxLength={100}
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  aria-describedby="claim-status"
                />
              </label>
              <Button
                type="submit"
                disabled={pending || !store.ready || !!store.error}
              >
                {pending
                  ? "Validating demonstration…"
                  : "Collect demonstration stamp"}
              </Button>
              <p
                id="claim-status"
                role="status"
                className="text-sm text-primary"
              >
                {pending
                  ? "Pending local validation…"
                  : (claimMessages[status] ??
                    (status
                      ? "The local save could not be confirmed. Review your collection before trying again."
                      : ""))}
              </p>
            </form>
          )}
          <p className="text-sm text-muted">
            QR scanning is a future option. Camera access is never required for
            this demonstration.
          </p>
          <LocalFeedback {...store} />
          {store.error && (
            <ResetLocal
              label="unreadable demonstration bookings and claims only; memories remain"
              onReset={store.reset}
            />
          )}
        </section>
      ) : (
        <section className="rounded-card border border-dashed border-border-strong p-5 sm:p-8">
          <h2 className="font-display text-heading">
            Agency collection is not connected yet.
          </h2>
          <p className="mt-3 text-muted">
            Manual and QR claims remain unavailable until authorized agency
            completion and server validation are implemented. No collection
            credential can be submitted here. You can still record your own
            travel memories.
          </p>
        </section>
      )}
      <ExperienceDialog
        open={open}
        onClose={() => setOpen(false)}
        titleId="stamp-unlocked-title"
      >
        <h2
          id="stamp-unlocked-title"
          className="font-display text-section text-primary"
        >
          A new chapter, collected.
        </h2>
        <p className="mt-3 text-muted">
          Agency workflow demonstration · not verified travel.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {revealed.map((id) => (
            <div key={id}>
              <DistrictStamp
                identity={stampIdentity(id)!}
                country={passportCountry}
              />
              <p className="text-center font-semibold">
                {stampIdentity(id)!.name} · {stampIdentity(id)!.provinceName}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted">
          Eligible local progress has been updated. Repeated districts do not
          increase unique counts. Verified stamps remain 0.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link className="home-action bg-primary text-white" href="/passport">
            View My Passport
          </Link>
          <Link className="home-text-link" href="/passport/achievements">
            Review achievements
          </Link>
          <Link className="home-text-link" href="/discover">
            Continue Exploring
          </Link>
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Close stamp reveal
          </Button>
        </div>
      </ExperienceDialog>
    </div>
  );
}
