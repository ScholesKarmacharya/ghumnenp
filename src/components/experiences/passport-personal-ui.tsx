"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useRef, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { T } from "@/components/discovery/locale";
import { localKeys, useLocalRecords } from "./local-store";
import {
  personalStoreSchema,
  emptyPersonal,
  claimStoreSchema,
  emptyClaims,
  personalDetailsSchema,
  passportProfileSchema,
  personalities,
  passportInterests,
  collectionProgress,
  publicPassportSummary,
} from "@/features/experiences/passport-personal";
import {
  type PassportRecords,
  achievements,
} from "@/features/experiences/passport";
import {
  passportCountry,
  stampIdentity,
} from "@/features/experiences/stamp-registry";
import { DistrictStamp } from "./district-stamp";
import {
  ExperienceHeading,
  LocalNotice,
  LocalFeedback,
  Stat,
  ResetLocal,
} from "./shared";
import styles from "./passport-challenge.module.css";
export function usePersonalPassport() {
  return useLocalRecords(
    localKeys.personal,
    personalStoreSchema,
    emptyPersonal,
  );
}
export function usePassportClaims() {
  return useLocalRecords(localKeys.claims, claimStoreSchema, emptyClaims);
}
function ProfilePortrait({ photo, name }: { photo: string; name: string }) {
  const [failed, setFailed] = useState(false);
  return photo && !failed ? (
    <Image
      src={photo}
      alt="Your private passport photograph"
      width={96}
      height={96}
      unoptimized
      onError={() => setFailed(true)}
      className="h-24 w-24 rounded-control object-cover"
    />
  ) : (
    <span
      aria-label="Profile photograph unavailable or not selected"
      className="flex h-20 w-20 items-center justify-center rounded-control border border-sand font-display text-3xl"
    >
      {Array.from(name)[0]}
    </span>
  );
}
export function PersonalizedPassport({
  records,
  children,
}: {
  records: PassportRecords;
  children: ReactNode;
}) {
  const store = usePersonalPassport(),
    claims = usePassportClaims();
  const profile = store.data.profile;
  const progress = collectionProgress(records, claims.data, profile?.id);
  const [share, setShare] = useState(false),
    [notice, setNotice] = useState("");
  return (
    <div className="space-y-8">
      <ExperienceHeading
        name="Passport"
        title={
          profile
            ? "Your story, one district at a time."
            : "One Nepal. 77 districts. Your story to collect."
        }
        description={
          profile
            ? "A personal collection of the places that stay with you."
            : "Make room for the journeys you have taken, and the ones still ahead."
        }
      />
      <LocalNotice>
        Recreational device-local passport. Not an identity document, verified
        travel record or account-synced service. Anyone using this browser can
        read it.
      </LocalNotice>
      <LocalFeedback {...store} />
      {!profile && (
        <p className="text-sm font-semibold text-primary">
          {progress.districts} of 77 districts
        </p>
      )}
      {!store.ready ? (
        <p>Preparing your passport…</p>
      ) : !profile ? (
        <section className={styles.book}>
          <div className={styles.cover}>
            <Image
              src="/images/ghumnelogo.png"
              width={474}
              height={158}
              alt="Ghumne"
              className="mb-10 h-auto w-40 rounded-control bg-white p-2"
            />
            <p className="text-sm">YOUR RECREATIONAL TRAVEL PASSPORT</p>
            <h2 className="mt-4 font-display text-section">
              A little journey.
              <br />A lasting story.
            </h2>
            <p className="mt-5">
              A name, a collection, a new reason to explore.
            </p>
          </div>
          <div className={styles.page}>
            <div className="grid grid-cols-3 gap-2">
              {["mustang", "ilam", "rupandehi"].map((id) => (
                <DistrictStamp
                  key={id}
                  identity={stampIdentity(id)!}
                  country={passportCountry}
                />
              ))}
            </div>
            <h2 className="mt-5 font-display text-heading text-primary">
              Your Nepal, collected.
            </h2>
            <p className="mt-3 text-muted">
              Create your personal cover, collect district stamps and keep your
              memories together. Existing memories stay on this device.
            </p>
            <Link
              className="home-action mt-6 bg-primary text-white"
              href="/passport/create"
            >
              <T>Create My Passport</T>
            </Link>
            <Link
              className="home-text-link mt-4 block"
              href="/passport/collection"
            >
              Preview the stamp collection
            </Link>
          </div>
        </section>
      ) : (
        <>
          <section
            aria-label="Your personalized Ghumne passport"
            className={styles.book}
          >
            <div className={styles.cover}>
              <Image
                src="/images/ghumnelogo.png"
                width={474}
                height={158}
                alt="Ghumne"
                className="h-auto w-40 rounded-control bg-white p-2"
              />
              <p className="mt-8 text-sm">GHUMNE TRAVEL PASSPORT · NEPAL</p>
              <div className="mt-6 flex flex-wrap items-center gap-5">
                <ProfilePortrait
                  key={profile.photo}
                  photo={profile.photo}
                  name={profile.fullName}
                />
                <div className="min-w-0">
                  <h2 className="font-display text-3xl [overflow-wrap:anywhere]">
                    {profile.fullName}
                  </h2>
                  <p className="mt-2 text-sm">
                    {profile.personality || "Your journey, your way"}
                  </p>
                </div>
              </div>
              <p className="mt-8 text-sm [overflow-wrap:anywhere]">
                {profile.reference}
              </p>
              <p className="mt-2 text-sm">
                Created{" "}
                <time>
                  {new Intl.DateTimeFormat("en-CA", {
                    timeZone: "Asia/Kathmandu",
                  }).format(new Date(profile.createdAt))}
                </time>{" "}
                · Local demonstration
              </p>
            </div>
            <div className={styles.page}>
              <p className="text-sm font-semibold text-muted">
                YOUR EXPLORATION COLLECTION
              </p>
              <div className="mt-6 grid grid-cols-2 gap-5">
                <Stat
                  label="Districts explored"
                  value={`${progress.districts}/77`}
                />
                <Stat
                  label="Provinces explored"
                  value={`${progress.provinces}/7`}
                />
                <Stat label="Stamp collection" value={progress.districts} />
                <Stat label="Travel memories" value={records.memories.length} />
                <Stat
                  label="Earned achievements"
                  value={
                    achievements({
                      ...records,
                      visits: progress.visited,
                    }).filter((a) => a.earned).length
                  }
                />
                <Stat
                  label="Verified stamps"
                  value={0}
                  detail="Verification is not connected"
                />
              </div>
              <progress
                aria-label="District exploration progress"
                className="mt-6 h-2 w-full accent-primary"
                max={77}
                value={progress.districts}
              />
              <p className="mt-3 text-sm text-muted">
                Self-recorded and clearly marked demonstration visits. No reward
                verification.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  className="home-action bg-primary text-white"
                  href="/passport/collect"
                >
                  Collect a Stamp
                </Link>
                <Link
                  className="home-action border border-border-strong"
                  href="/passport/collection"
                >
                  View Stamp Collection
                </Link>
                <Link className="home-text-link" href="/passport/edit">
                  Edit Passport
                </Link>
                <Link className="home-text-link" href="/passport/achievements">
                  View Achievements
                </Link>
                <Button
                  variant="ghost"
                  aria-expanded={share}
                  onClick={() => setShare(!share)}
                >
                  Share Passport
                </Button>
              </div>
            </div>
          </section>
          {share && (
            <section className="space-y-3 rounded-card border border-border p-5">
              <h2 className="font-display text-heading">
                Review your shared summary
              </h2>
              <p className="text-sm text-muted">
                Your name, date of birth, photo, home, reference, visit dates
                and private notes are excluded.
              </p>
              <pre className="whitespace-pre-wrap font-sans text-sm">
                {publicPassportSummary(profile, records)}
              </pre>
              <Button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(
                      publicPassportSummary(profile, records),
                    );
                    setNotice("Summary copied. Nothing was published.");
                  } catch {
                    setNotice("Copy unavailable. Select the summary manually.");
                  }
                }}
              >
                Copy reviewed summary
              </Button>
              <p role="status">{notice}</p>
            </section>
          )}
        </>
      )}
      <section>
        <div className="mb-4 flex flex-wrap justify-between gap-3">
          <h2 className="font-display text-heading text-primary">
            Travel memories
          </h2>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/passport/journal" className="home-text-link">
              Open travel journal
            </Link>
            <Link href="/passport/wrapped" className="home-text-link">
              Ghumne Wrapped
            </Link>
            <Link href="/passport/memories/new" className="home-text-link">
              Add a memory
            </Link>
          </div>
        </div>
        {children}
      </section>
      {(profile || store.error) && (
        <ResetLocal
          label="personal passport details and photo (memories remain)"
          onReset={store.reset}
        />
      )}
    </div>
  );
}
async function localPhoto(file: File) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 2_000_000
  )
    throw Error("Choose a JPEG, PNG or WebP smaller than 2 MB.");
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas"),
      scale = Math.min(1, 256 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas
      .getContext("2d")
      ?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.75);
  } finally {
    bitmap.close();
  }
}
export function PassportRegistration({ edit = false }: { edit?: boolean }) {
  const store = usePersonalPassport();
  if (!store.ready)
    return (
      <>
        <p role="status">Preparing your private passport form…</p>
        <noscript>
          Device-local Passport creation needs JavaScript. No personal details
          were sent or stored.
        </noscript>
      </>
    );
  if (store.error)
    return (
      <>
        <ExperienceHeading
          name="Passport"
          title="Your private Passport data needs attention."
          description="Unreadable records were preserved. Review this feature before clearing anything."
        />
        <LocalFeedback {...store} />
        <ResetLocal
          label="unreadable personal passport details only; memories remain"
          onReset={store.reset}
        />
      </>
    );
  if (!edit && store.data.profile)
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <ExperienceHeading
          name="Passport"
          title="Your Ghumne Passport is ready."
          description="A personal cover for the journeys you will remember."
        />
        <p role="status">
          Your recreational passport is ready on this device. Nothing was
          uploaded.
        </p>
        <Link className="home-text-link" href="/passport">
          View My Passport
        </Link>
      </div>
    );
  if (edit && !store.data.profile)
    return (
      <p>
        Create a passport before editing.{" "}
        <Link className="home-text-link" href="/passport/create">
          Create My Passport
        </Link>
      </p>
    );
  return <PassportEditor key={store.data.profile?.id ?? "new"} store={store} />;
}
function PassportEditor({
  store,
}: {
  store: ReturnType<typeof usePersonalPassport>;
}) {
  const current = store.data.profile;
  const [photo, setPhoto] = useState(current?.photo ?? ""),
    [photoBusy, setPhotoBusy] = useState(false),
    [errors, setErrors] = useState<Record<string, string[]>>({}),
    [saved, setSaved] = useState(false);
  const busy = useRef(false);
  const attrs = (name: string) => ({
    "aria-invalid": !!errors[name] || undefined,
    "aria-describedby": errors[name] ? `personal-${name}-error` : undefined,
  });
  const error = (name: string) =>
    errors[name] && (
      <p
        id={`personal-${name}-error`}
        role="alert"
        className="text-sm text-danger"
      >
        {errors[name].join(" ")}
      </p>
    );
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current || photoBusy || saved) return;
    const data = new FormData(e.currentTarget),
      parsed = personalDetailsSchema.safeParse({
        fullName: data.get("fullName"),
        birthDate: data.get("birthDate"),
        home: data.get("home"),
        personality: data.get("personality"),
        interests: data.getAll("interests"),
        photo,
      });
    if (!parsed.success) {
      setErrors(parsed.error.flatten().fieldErrors);
      return;
    }
    busy.current = true;
    const id = current?.id ?? crypto.randomUUID();
    const profile = passportProfileSchema.parse({
      ...parsed.data,
      id,
      reference: "LOCAL-NP-" + id.replaceAll("-", "").toUpperCase(),
      createdAt: current?.createdAt ?? new Date().toISOString(),
      source: "device-local-demonstration",
    });
    if (store.update((s) => ({ ...s, profile }))) {
      setSaved(true);
      return;
    }
    busy.current = false;
  }
  if (saved)
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <ExperienceHeading
          name="Passport"
          title="Your Passport details are updated."
          description="Your recreational passport remains private to this device."
        />
        <p role="status">
          Your recreational passport was saved on this device. Nothing was
          uploaded.
        </p>
        <Link href="/passport" className="home-action bg-primary text-white">
          View My Passport
        </Link>
      </div>
    );
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <ExperienceHeading
        name="Passport"
        title={
          current
            ? "Keep your passport personal."
            : "Create your Ghumne Passport."
        }
        description="Only your name is required. Optional details stay in this browser and are never uploaded."
      />
      <LocalNotice>
        Device-local demonstration. Shared-browser users can read these details.
        Optional date of birth is private and excluded from all sharing; leave
        it blank if you prefer.
      </LocalNotice>
      <form
        method="dialog"
        data-device-local-form
        onSubmit={submit}
        className="space-y-5 rounded-card border border-border bg-surface p-5 sm:p-8"
      >
        <label className="block font-semibold">
          Full name <span className="text-sm">(required)</span>
          <input
            name="fullName"
            className="home-planning-input"
            autoComplete="name"
            required
            maxLength={80}
            defaultValue={current?.fullName}
            {...attrs("fullName")}
          />
          {error("fullName")}
        </label>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <label className="block font-semibold">
            Date of birth (optional, private)
            <input
              type="date"
              name="birthDate"
              className="home-planning-input"
              defaultValue={current?.birthDate}
              autoComplete="off"
              {...attrs("birthDate")}
            />
            {error("birthDate")}
          </label>
          <label className="block font-semibold">
            Home district or city (optional)
            <input
              name="home"
              className="home-planning-input"
              maxLength={100}
              autoComplete="off"
              defaultValue={current?.home}
              {...attrs("home")}
            />
            {error("home")}
          </label>
        </div>
        <label className="block font-semibold">
          Travel personality (optional)
          <select
            name="personality"
            className="home-planning-input"
            defaultValue={current?.personality}
          >
            <option value="">Choose your style</option>
            {personalities.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <fieldset className="min-w-0">
          <legend className="font-semibold">Travel interests (optional)</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {passportInterests.map((i) => (
              <label
                key={i}
                className="flex min-h-control items-center gap-2 rounded-control border border-border px-3"
              >
                <input
                  type="checkbox"
                  name="interests"
                  value={i}
                  defaultChecked={current?.interests.includes(i)}
                />
                {i}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block font-semibold">
          Profile photograph (optional)
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="home-planning-input"
            disabled={photoBusy}
            {...attrs("photo")}
            aria-describedby={`photo-guidance${errors.photo?.length ? " personal-photo-error" : ""}`}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setPhotoBusy(true);
              try {
                setPhoto(await localPhoto(file));
                setErrors((s) => {
                  const next = { ...s };
                  delete next.photo;
                  return next;
                });
              } catch {
                setErrors((s) => ({
                  ...s,
                  photo: ["Choose a readable JPEG, PNG or WebP under 2 MB."],
                }));
              } finally {
                setPhotoBusy(false);
              }
            }}
          />
        </label>
        <p id="photo-guidance" className="text-sm text-muted">
          Resized and stored on this device only. Never part of the default
          shared summary.
        </p>
        {error("photo")}
        {photo && (
          <div>
            <Image
              src={photo}
              width={96}
              height={96}
              alt="Private profile photo preview"
              unoptimized
              className="h-24 w-24 rounded-control object-cover"
            />
            <Button variant="ghost" onClick={() => setPhoto("")}>
              Remove photo
            </Button>
          </div>
        )}
        <LocalFeedback {...store} />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={photoBusy || saved}>
            {saved
              ? "Passport saved"
              : photoBusy
                ? "Preparing photo…"
                : current
                  ? "Save passport details"
                  : "Create My Passport"}
          </Button>
          <Link href="/passport" className="home-text-link">
            {saved ? "View My Passport" : "Back to Passport"}
          </Link>
        </div>
        <p role="status">
          {saved
            ? "Your recreational passport was saved on this device. Nothing was uploaded."
            : ""}
        </p>
      </form>
    </div>
  );
}
