"use client";
import Link from "next/link";
import { useState } from "react";
import {
  PersonalizedPassport,
  usePersonalPassport,
  usePassportClaims,
} from "./passport-personal-ui";
import { Button } from "@/components/ui/button";
import { T, useLocale } from "@/components/discovery/locale";
import { destinations } from "@/features/discovery/destinations";
import {
  districts,
  districtById,
  provinces,
  districtSources,
} from "@/features/experiences/districts";
import {
  passportSchema,
  emptyPassport,
  achievements,
  districtStatus,
  setDistrictStatus,
  memoryShareText,
  type TravelMemory,
} from "@/features/experiences/passport";
import { localKeys, useLocalRecords } from "./local-store";
import {
  ExperienceHeading,
  ExperienceTabs,
  passportLinks,
  LocalNotice,
  LocalFeedback,
  ResetLocal,
} from "./shared";
export function usePassport() {
  return useLocalRecords(localKeys.passport, passportSchema, emptyPassport);
}
export function PassportOverview() {
  const store = usePassport();
  return (
    <PersonalizedPassport records={store.data}>
      <LocalFeedback {...store} />
      <MemoryList
        memories={store.data.memories}
        ready={store.ready && !store.error}
        onRemove={(id) =>
          store.update((p) => ({
            ...p,
            memories: p.memories.filter((m) => m.id !== id),
          }))
        }
      />
      <ResetLocal
        label="Passport memories, visits and wishlist"
        onReset={store.reset}
      />
    </PersonalizedPassport>
  );
}
export function MemoryList({
  memories,
  onRemove,
  ready,
}: {
  memories: TravelMemory[];
  onRemove: (id: string) => void;
  ready: boolean;
}) {
  const [remove, setRemove] = useState("");
  const [share, setShare] = useState("");
  const [notice, setNotice] = useState("");
  if (!memories.length)
    return (
      <div className="rounded-card border border-dashed border-border-strong v4-panel p-6 sm:p-8">
        <p className="font-display text-heading text-primary">
          Your first memory belongs here.
        </p>
        <p className="mt-3 text-muted">
          Record a place you have visited. Nothing is added until you save it.
        </p>
        <Link href="/passport/memories/new" className="home-text-link mt-3">
          <T>Add a memory</T>
        </Link>
      </div>
    );
  return (
    <>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[...memories]
          .sort((a, b) => b.date.localeCompare(a.date))
          .map((m) => (
            <li
              key={m.id}
              className="min-w-0 rounded-card border border-border bg-surface p-5"
            >
              <p className="text-sm text-muted">
                {districtById(m.district)?.name} ·{" "}
                <time dateTime={m.date}>{m.date}</time>
              </p>
              <h3 className="mt-2 font-display text-heading text-primary">
                {m.title}
              </h3>
              <p className="mt-1 font-medium">{m.destination}</p>
              {m.notes && (
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted">
                  {m.notes}
                </p>
              )}
              <p className="mt-3 text-sm text-muted">
                Self-recorded · Private device record
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                <Link
                  className="home-text-link"
                  href={`/passport/memories/${m.id}/edit`}
                >
                  <T>Edit memory</T>
                </Link>
                <button
                  disabled={!ready}
                  className="home-text-link"
                  onClick={() => setRemove(m.id)}
                  aria-label={`Remove memory ${m.title}`}
                >
                  <T>Remove</T>
                </button>
                <button
                  className="home-text-link"
                  onClick={() => {
                    setShare(share === m.id ? "" : m.id);
                    setNotice("");
                  }}
                  aria-expanded={share === m.id}
                >
                  <T>Share selected summary</T>
                </button>
              </div>
              {remove === m.id && (
                <div className="mt-4 border-t border-border pt-4">
                  <p className="mb-3 text-sm">
                    Remove this memory permanently from this device? Other
                    visits remain.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      onClick={() => {
                        onRemove(m.id);
                        setRemove("");
                      }}
                    >
                      Confirm removal
                    </Button>
                    <Button variant="secondary" onClick={() => setRemove("")}>
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
              {share === m.id && (
                <div className="mt-4 space-y-3 rounded-control bg-home-inset p-4">
                  <p className="text-sm text-muted">
                    Only this title and destination summary will be copied. Your
                    date, notes and other memories are excluded. Review before
                    sharing.
                  </p>
                  <pre className="whitespace-pre-wrap font-sans text-sm">
                    {memoryShareText(m)}
                  </pre>
                  <Button
                    variant="secondary"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(memoryShareText(m));
                        setNotice(
                          "Selected summary copied. Nothing was published.",
                        );
                      } catch {
                        setNotice(
                          "Copy unavailable. Select the summary manually.",
                        );
                      }
                    }}
                  >
                    Copy this summary
                  </Button>
                </div>
              )}
            </li>
          ))}
      </ul>
      <p role="status" className="mt-3 text-sm text-primary">
        {notice}
      </p>
    </>
  );
}
export function DistrictDirectory() {
  const store = usePassport();
  const { locale, t } = useLocale();
  const [term, setTerm] = useState("");
  const [province, setProvince] = useState("");
  const [status, setStatus] = useState("");
  const visible = districts.filter(
    (d) =>
      `${d.name} ${d.aliases}`
        .toLowerCase()
        .includes(term.trim().toLowerCase()) &&
      (!province || d.province === province) &&
      (!status || districtStatus(store.data, d.id) === status),
  );
  return (
    <div className="space-y-7">
      <ExperienceHeading
        name="Passport"
        title="Seventy-seven places to begin."
        description="Explore Nepal by district. Mark a self-recorded visit or keep a place on your wishlist."
      />
      <ExperienceTabs active="/passport/districts" links={passportLinks} />
      <LocalNotice />
      <LocalFeedback {...store} />
      <aside className="rounded-control bg-home-inset p-4 text-sm leading-relaxed text-muted">
        <strong className="text-primary">District directory · Map-ready</strong>
        <p className="mt-1">
          This accessible list covers all seven provinces and 77 districts.
          Accurate, licensed boundary data has not been integrated; no
          approximate map is shown.
        </p>
      </aside>
      <form
        data-device-local-form
        onSubmit={(e) => e.preventDefault()}
        aria-label="District filters"
        className="grid grid-cols-1 gap-4 rounded-card border border-border bg-surface p-5 md:grid-cols-3"
      >
        <label className="text-sm font-semibold">
          <T>Search districts</T>
          <input
            className="home-planning-input"
            type="search"
            disabled={!store.ready}
            value={term}
            maxLength={80}
            onChange={(e) => setTerm(e.target.value)}
          />
        </label>
        <label className="text-sm font-semibold">
          <T>Province</T>
          <select
            className="home-planning-input"
            value={province}
            aria-label={t("Province")}
            disabled={!store.ready}
            onChange={(e) => setProvince(e.target.value)}
          >
            <option value="">All provinces</option>
            {provinces.map((p) => (
              <option key={p.id} value={p.id}>
                {locale === "ne" ? p.ne : p.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          <T>Travel status</T>
          <select
            className="home-planning-input"
            value={status}
            aria-label={t("Travel status")}
            disabled={!store.ready}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All districts</option>
            <option value="visited">Visited · self-recorded</option>
            <option value="wishlist">Wishlist</option>
            <option value="unvisited">Unvisited</option>
          </select>
        </label>
        <Button
          variant="secondary"
          disabled={!store.ready}
          onClick={() => {
            setTerm("");
            setProvince("");
            setStatus("");
          }}
        >
          Clear district filters
        </Button>
      </form>
      <p role="status" className="text-sm text-muted">
        {visible.length} of 77 districts shown
      </p>
      {visible.length ? (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((d) => (
            <li key={d.id}>
              <Link
                href={`/passport/districts/${d.id}`}
                className="flex h-full min-h-control flex-col gap-2 rounded-control border border-border bg-surface p-4 hover:border-primary"
              >
                <span className="font-semibold text-primary">{d.name}</span>
                <span className="text-sm text-muted">
                  {provinces.find((p) => p.id === d.province)?.name}
                </span>
                <span className="text-sm font-medium text-primary">
                  {districtStatus(store.data, d.id) === "visited"
                    ? "Visited · self-recorded"
                    : districtStatus(store.data, d.id) === "wishlist"
                      ? "On your wishlist"
                      : "Not yet recorded"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="border border-dashed border-border p-6">
          No district matches these filters. Try another name or clear the
          filters.
        </p>
      )}
      <details className="text-sm text-muted">
        <summary className="min-h-control cursor-pointer py-3">
          Directory sources and naming
        </summary>
        <p>
          Nawalpur means Nawalparasi East; Parasi means Nawalparasi West. East
          and West Rukum are separate districts. Spellings vary between official
          English transliterations.
        </p>
        <ul>
          {districtSources.map(([name, href]) => (
            <li key={name}>
              <a
                className="home-text-link"
                href={href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {name}
              </a>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
export function DistrictDetail({ id }: { id: string }) {
  const d = districtById(id)!;
  const store = usePassport();
  const status = districtStatus(store.data, id);
  const localMemories = store.data.memories.filter((m) => m.district === id);
  const relevant = destinations.filter((g) => d.guides.includes(g.slug));
  return (
    <div className="space-y-7">
      <Link href="/passport/districts" className="home-text-link">
        ← <T>Explore districts</T>
      </Link>
      <ExperienceHeading
        name="Passport"
        title={d.name}
        description={`${provinces.find((p) => p.id === d.province)?.name} Province${d.aliases ? ` · Also known as ${d.aliases}` : ""}`}
      />
      <LocalNotice />
      <LocalFeedback {...store} />
      <section className="rounded-card border border-border bg-surface p-6">
        <h2 className="font-display text-heading text-primary">
          <T>Your travel status</T>
        </h2>
        <p className="mt-3 text-muted">
          {status === "visited"
            ? "Visited · self-recorded"
            : status === "wishlist"
              ? "On your wishlist"
              : "No visit recorded yet"}
        </p>
        <fieldset disabled={!store.ready || !!store.error} className="mt-5">
          <legend className="text-sm font-semibold">
            Set a self-recorded status
          </legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {["visited", "wishlist", "unvisited"].map((value) => (
              <Button
                key={value}
                variant={
                  (store.data.visits.includes(id) && value === "visited") ||
                  (store.data.wishlist.includes(id) && value === "wishlist")
                    ? "primary"
                    : "secondary"
                }
                onClick={() =>
                  store.update((p) => setDistrictStatus(p, id, value))
                }
              >
                {value === "visited"
                  ? "Mark visited"
                  : value === "wishlist"
                    ? "Add to wishlist"
                    : "Clear manual status"}
              </Button>
            ))}
          </div>
        </fieldset>
        {localMemories.length > 0 && (
          <p className="mt-4 text-sm text-muted">
            This district also has {localMemories.length} memory record(s), so
            it stays explored until those memories are explicitly removed.
            Clearing manual status never deletes a memory.
          </p>
        )}
        <Link
          href={`/passport/memories/new?district=${id}`}
          className="home-text-link mt-4"
        >
          <T>Add a memory</T>
        </Link>
      </section>
      <section className="space-y-4">
        <h2 className="font-display text-section text-primary">
          <T>Visit history</T>
        </h2>
        <MemoryList
          memories={localMemories}
          ready={store.ready && !store.error}
          onRemove={(memoryId) =>
            store.update((p) => ({
              ...p,
              memories: p.memories.filter((m) => m.id !== memoryId),
            }))
          }
        />
      </section>
      <section className="space-y-4">
        <h2 className="font-display text-section text-primary">
          <T>Get to know the place</T>
        </h2>
        {relevant.length ? (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {relevant.map((g) => (
              <li
                key={g.slug}
                className="rounded-card border border-border bg-surface p-5"
              >
                <h3 className="font-display text-heading text-primary">
                  {g.name}
                </h3>
                <p className="my-3 text-muted">{g.summary}</p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    className="home-text-link"
                    href={`/destinations/${g.slug}`}
                  >
                    Read destination guide
                  </Link>
                  <Link
                    className="home-text-link"
                    href={`/packages?destination=${g.query}`}
                  >
                    Explore packages
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <>
            <p className="text-muted">
              A district-specific guide is not available yet. Explore the
              existing Nepal guides or prepare a personal trip brief.
            </p>
            <Link href="/destinations" className="home-text-link">
              Explore destination guides
            </Link>
            <Link href="/packages" className="home-text-link ml-3">
              Explore packages
            </Link>
          </>
        )}
        <p className="text-sm text-muted">
          Package discovery currently has no live agency inventory. A district
          visit does not confirm agency availability.
        </p>
      </section>
    </div>
  );
}
export function PassportAchievements() {
  const store = usePassport();
  const personal = usePersonalPassport(),
    claims = usePassportClaims();
  const demonstrationDistricts = claims.data.claims
    .filter((c) => c.traveler === personal.data.profile?.id)
    .flatMap((c) => c.districts);
  const items = achievements({
    ...store.data,
    visits: [...new Set([...store.data.visits, ...demonstrationDistricts])],
  });
  return (
    <div className="space-y-8">
      <ExperienceHeading
        name="Passport"
        title="A little further, every journey."
        description="Milestones from personal visit records and explicitly labeled itinerary demonstrations. No location or agency verification is implied."
      />
      <ExperienceTabs active="/passport/achievements" links={passportLinks} />
      <LocalFeedback {...store} />
      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((a) => (
          <li
            key={a.id}
            className={`min-w-0 rounded-card border p-6 ${a.earned ? "border-primary bg-home-inset" : "border-border bg-surface"}`}
          >
            <p className="text-sm font-semibold text-muted">
              {a.earned
                ? demonstrationDistricts.length
                  ? "Earned · local collection"
                  : "Earned · self-recorded"
                : "Not yet earned"}
            </p>
            <h2 className="mt-3 font-display text-heading text-primary">
              {a.name}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {a.requirement}
            </p>
            <label htmlFor={a.id} className="mt-4 block text-sm font-semibold">
              {a.value} / {a.target}
            </label>
            <progress
              className="mt-2 h-2 w-full accent-primary"
              id={a.id}
              max={a.target}
              value={a.value}
            />
          </li>
        ))}
      </ul>
      <LocalNotice>
        Achievements are personal milestones, not credentials, money or
        redeemable rewards.
      </LocalNotice>
    </div>
  );
}
