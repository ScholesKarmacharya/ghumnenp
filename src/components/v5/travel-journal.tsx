"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { districts, districtById } from "@/features/experiences/districts";
import {
  memorySchema,
  memoryShareText,
  type TravelMemory,
} from "@/features/experiences/passport";
import { usePassport } from "@/components/experiences/passport";
import {
  JOURNAL_EXTRAS_KEY,
  MAX_JOURNAL_PHOTOS_PER_ENTRY,
  compressPhoto,
  journalExtrasFit,
  parseJournalExtras,
  serializeJournalExtras,
  type JournalExtrasMap,
} from "@/features/v5/journal";
import { Icon } from "@/components/home/icon";

function readExtras(): JournalExtrasMap {
  try {
    return parseJournalExtras(window.localStorage.getItem(JOURNAL_EXTRAS_KEY));
  } catch {
    return {};
  }
}

function writeExtras(map: JournalExtrasMap): boolean {
  try {
    if (!journalExtrasFit(map)) return false;
    window.localStorage.setItem(
      JOURNAL_EXTRAS_KEY,
      serializeJournalExtras(map),
    );
    return true;
  } catch {
    return false;
  }
}

export function TravelJournal() {
  const store = usePassport();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [extras, setExtras] = useState<JournalExtrasMap>({});
  const [search, setSearch] = useState("");
  const [districtFilter, setDistrictFilter] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let mounted = true;
    void Promise.resolve().then(() => {
      if (mounted) setExtras(readExtras());
    });
    return () => {
      mounted = false;
    };
  }, []);

  const sorted = useMemo(
    () => [...store.data.memories].sort((a, b) => b.date.localeCompare(a.date)),
    [store.data.memories],
  );
  const filtered = sorted.filter((memory) => {
    if (districtFilter && memory.district !== districtFilter) return false;
    if (!search.trim()) return true;
    const needle = search.trim().toLowerCase();
    return `${memory.title} ${memory.destination} ${memory.notes} ${districtById(memory.district)?.name ?? ""}`
      .toLowerCase()
      .includes(needle);
  });
  const selected =
    filtered.find((memory) => memory.id === selectedId) ?? filtered[0] ?? null;
  const districtsPresent = useMemo(
    () => [...new Set(sorted.map((memory) => memory.district))],
    [sorted],
  );

  function persistExtras(
    memoryId: string,
    value: JournalExtrasMap[string] | null,
  ) {
    const next = { ...readExtras() };
    if (value) next[memoryId] = value;
    else delete next[memoryId];
    if (!writeExtras(next)) {
      setNotice(
        "Journal photos could not be saved — device storage is full. The text memory was kept.",
      );
      return false;
    }
    setExtras(next);
    return true;
  }

  function saveMemory(memory: TravelMemory, extra: JournalExtrasMap[string]) {
    const ok = store.update((current) => ({
      ...current,
      memories: current.memories.some((m) => m.id === memory.id)
        ? current.memories.map((m) => (m.id === memory.id ? memory : m))
        : [...current.memories, memory],
    }));
    if (!ok) {
      setNotice(
        "The memory could not be saved. Check the fields or storage limits.",
      );
      return;
    }
    persistExtras(memory.id, extra);
    setEditing(null);
    setSelectedId(memory.id);
    setNotice("Memory saved privately on this device.");
  }

  function deleteMemory(id: string) {
    const ok = store.update((current) => ({
      ...current,
      memories: current.memories.filter((m) => m.id !== id),
    }));
    if (ok) {
      persistExtras(id, null);
      setSelectedId(null);
      setConfirmDeleteId(null);
      setEditing(null);
      setNotice("Memory deleted from this device.");
    }
  }

  function exportAll() {
    const payload = {
      exportedAt: new Date().toISOString(),
      memories: sorted,
      extras,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "ghumne-travel-journal.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  if (!store.ready) {
    return <p className="text-muted">Preparing your journal…</p>;
  }

  const selectedExtra = selected ? extras[selected.id] : undefined;

  return (
    <div className="space-y-6">
      {store.error && (
        <p
          role="alert"
          className="rounded-control border border-danger bg-danger-surface px-4 py-3 text-sm text-danger"
        >
          {store.error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="rounded-control border border-border bg-home-inset px-4 py-3 text-sm text-primary"
        >
          {notice}
        </p>
      )}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <div className="min-w-52 flex-1">
            <Input
              id="journal-search"
              label="Search memories"
              placeholder="Title, place or words…"
              value={search}
              onChange={(event) => setSearch(event.currentTarget.value)}
            />
          </div>
          <Select
            id="journal-district"
            label="District"
            value={districtFilter}
            onChange={(event) => setDistrictFilter(event.currentTarget.value)}
          >
            <option value="">All districts</option>
            {districtsPresent.map((id) => (
              <option key={id} value={id}>
                {districtById(id)?.name ?? id}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => setEditing("new")}>
            Add a memory
          </Button>
          {sorted.length > 0 && (
            <Button type="button" variant="secondary" onClick={exportAll}>
              Export journal
            </Button>
          )}
        </div>
      </div>

      {editing === "new" && sorted.length === 0 ? (
        <JournalEditor onCancel={() => setEditing(null)} onSave={saveMemory} />
      ) : sorted.length === 0 ? (
        <div className="rounded-card border border-dashed border-border-strong/70 bg-surface/70 p-8 text-center sm:p-12">
          <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-primary text-white">
            <Icon name="book" className="size-7" />
          </span>
          <h2 className="font-display text-2xl font-semibold text-primary">
            Your journal is waiting
          </h2>
          <p className="mx-auto mt-2 max-w-md leading-relaxed text-muted">
            Record your first travel memory — where you went, who was with you,
            and what you want to remember. It stays private on this device and
            never awards a verified Passport stamp by itself.
          </p>
          <Button
            type="button"
            className="mt-5"
            onClick={() => setEditing("new")}
          >
            Create your first memory
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
          <nav aria-label="Journal timeline" className="min-w-0">
            <ol className="space-y-2 lg:max-h-[640px] lg:overflow-y-auto lg:pr-1">
              {filtered.map((memory) => (
                <li key={memory.id}>
                  <button
                    type="button"
                    aria-current={
                      selected?.id === memory.id ? "true" : undefined
                    }
                    onClick={() => {
                      setSelectedId(memory.id);
                      setEditing(null);
                    }}
                    className={`w-full rounded-control border px-4 py-3 text-left transition-colors ${
                      selected?.id === memory.id
                        ? "border-primary bg-home-inset"
                        : "border-border bg-surface hover:border-primary"
                    }`}
                  >
                    <span className="block text-xs font-semibold tracking-wide text-muted uppercase">
                      {memory.date} ·{" "}
                      {districtById(memory.district)?.name ?? memory.district}
                    </span>
                    <span className="mt-1 block font-display text-lg leading-snug font-semibold text-primary">
                      {memory.title}
                    </span>
                    <span className="mt-0.5 block text-sm text-muted">
                      {memory.destination}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            {filtered.length === 0 && (
              <p className="text-sm text-muted">
                No memories match your search and filters.
              </p>
            )}
          </nav>

          <div className="min-w-0">
            {editing !== null ? (
              <JournalEditor
                key={editing}
                existing={
                  editing === "new"
                    ? undefined
                    : sorted.find((m) => m.id === editing)
                }
                extra={editing === "new" ? undefined : extras[editing]}
                onCancel={() => setEditing(null)}
                onSave={saveMemory}
              />
            ) : selected ? (
              <article className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
                {selectedExtra?.photos[0] ? (
                  <div className="relative aspect-[16/9] w-full">
                    <Image
                      src={selectedExtra.photos[0]}
                      alt=""
                      fill
                      sizes="(max-width: 1023px) 100vw, 60vw"
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                ) : null}
                <div className="space-y-4 p-6 sm:p-8">
                  <p className="text-sm font-medium text-muted">
                    {selected.date} ·{" "}
                    {districtById(selected.district)?.name ?? selected.district}
                    {districtById(selected.district)
                      ? ` District, ${districtById(selected.district)!.province} Province`
                      : ""}
                  </p>
                  <h2 className="font-display text-3xl leading-tight font-semibold text-primary">
                    {selected.title}
                  </h2>
                  <p className="font-medium text-primary">
                    {selected.destination}
                  </p>
                  {selected.notes && (
                    <p className="max-w-reading leading-relaxed whitespace-pre-line text-muted">
                      {selected.notes}
                    </p>
                  )}
                  {selectedExtra?.companions.length ? (
                    <p className="text-sm text-muted">
                      With: {selectedExtra.companions.join(", ")}
                    </p>
                  ) : null}
                  {selectedExtra && selectedExtra.photos.length > 1 && (
                    <div className="grid grid-cols-3 gap-2">
                      {selectedExtra.photos.slice(1).map((photo, index) => (
                        <div
                          key={index}
                          className="relative aspect-[4/3] overflow-hidden rounded-control"
                        >
                          <Image
                            src={photo}
                            alt=""
                            fill
                            sizes="200px"
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="text-sm text-muted">
                    Self-recorded memory. It does not add a verified Passport
                    stamp.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setEditing(selected.id)}
                    >
                      Edit memory
                    </Button>
                    {confirmDeleteId === selected.id ? (
                      <>
                        <span className="text-sm text-danger">
                          Delete this memory? This cannot be undone.
                        </span>
                        <Button
                          type="button"
                          variant="danger"
                          onClick={() => deleteMemory(selected.id)}
                        >
                          Confirm delete
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setConfirmDeleteId(selected.id)}
                      >
                        Delete
                      </Button>
                    )}
                  </div>
                  <details className="border-t border-border pt-4">
                    <summary className="flex min-h-control cursor-pointer items-center font-medium text-primary underline underline-offset-4">
                      Share preview
                    </summary>
                    <pre className="mt-3 rounded-control bg-home-inset p-4 font-sans text-sm leading-relaxed whitespace-pre-wrap break-words text-foreground">
                      {memoryShareText(selected)}
                    </pre>
                    <p className="mt-2 text-sm text-muted">
                      Only this text is prepared for sharing. Photos stay on
                      this device unless you export them yourself.
                    </p>
                  </details>
                </div>
              </article>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

function JournalEditor({
  existing,
  extra,
  onCancel,
  onSave,
}: {
  existing?: TravelMemory;
  extra?: JournalExtrasMap[string];
  onCancel: () => void;
  onSave: (memory: TravelMemory, extra: JournalExtrasMap[string]) => void;
}) {
  const identifier = useRef(existing?.id ?? crypto.randomUUID());
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [photos, setPhotos] = useState<string[]>(extra?.photos ?? []);
  const [photoError, setPhotoError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onPhotos(event: React.ChangeEvent<HTMLInputElement>) {
    const files = [...(event.currentTarget.files ?? [])];
    event.currentTarget.value = "";
    if (!files.length) return;
    setBusy(true);
    setPhotoError("");
    try {
      const compressed: string[] = [];
      for (const file of files.slice(
        0,
        MAX_JOURNAL_PHOTOS_PER_ENTRY - photos.length,
      )) {
        compressed.push(await compressPhoto(file));
      }
      setPhotos((previous) =>
        [...previous, ...compressed].slice(0, MAX_JOURNAL_PHOTOS_PER_ENTRY),
      );
    } catch (error) {
      setPhotoError(
        error instanceof Error
          ? error.message
          : "That photo could not be added.",
      );
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const companions = String(data.get("companions") ?? "")
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean)
      .slice(0, 8);
    const parsed = memorySchema.safeParse({
      id: identifier.current,
      district: data.get("district"),
      destination: data.get("destination"),
      date: data.get("date"),
      title: data.get("title"),
      notes: data.get("notes"),
    });
    if (!parsed.success) {
      setErrors(parsed.error.flatten().fieldErrors);
      event.currentTarget
        .querySelector<HTMLElement>(
          `[name="${String(parsed.error.issues[0]?.path[0])}"]`,
        )
        ?.focus();
      return;
    }
    onSave(parsed.data, { photos, companions });
  }

  const firstError = (field: string) => errors[field]?.[0];

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={existing ? "Edit travel memory" : "New travel memory"}
      className="space-y-5 rounded-card border border-border bg-surface p-6 shadow-card sm:p-8"
    >
      <h2 className="font-display text-2xl font-semibold text-primary">
        {existing ? "Edit this memory" : "A new memory"}
      </h2>
      <Input
        id="journal-title"
        name="title"
        label="Trip title"
        required
        defaultValue={existing?.title ?? ""}
        error={firstError("title")}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          id="journal-entry-district"
          name="district"
          label="District"
          required
          defaultValue={existing?.district ?? ""}
          error={firstError("district")}
        >
          <option value="" disabled>
            Choose a district
          </option>
          {districts.map((district) => (
            <option key={district.id} value={district.id}>
              {district.name} ({district.province})
            </option>
          ))}
        </Select>
        <Input
          id="journal-date"
          name="date"
          type="date"
          label="Visit date"
          required
          defaultValue={existing?.date ?? ""}
          error={firstError("date")}
        />
      </div>
      <Input
        id="journal-destination"
        name="destination"
        label="Destination"
        required
        defaultValue={existing?.destination ?? ""}
        hint="For example Lukla, Sauraha or Phewa Lake."
        error={firstError("destination")}
      />
      <Textarea
        id="journal-notes"
        name="notes"
        label="Memories"
        rows={6}
        defaultValue={existing?.notes ?? ""}
        error={firstError("notes")}
      />
      <Input
        id="journal-companions"
        name="companions"
        label="Companions (optional)"
        placeholder="Names separated by commas"
        defaultValue={extra?.companions.join(", ") ?? ""}
      />
      <div>
        <label htmlFor="journal-photos" className="mb-2 block font-medium">
          Photographs (optional, up to {MAX_JOURNAL_PHOTOS_PER_ENTRY})
        </label>
        <input
          id="journal-photos"
          type="file"
          accept="image/*"
          multiple
          disabled={busy || photos.length >= MAX_JOURNAL_PHOTOS_PER_ENTRY}
          onChange={onPhotos}
          className="block w-full max-w-md text-sm text-muted file:mr-3 file:rounded-control file:border-0 file:bg-primary file:px-3 file:py-2 file:font-semibold file:text-white"
        />
        <p className="mt-1 text-sm text-muted">
          Photos are compressed and kept only in this browser, never uploaded.
        </p>
        {photoError && (
          <p role="alert" className="mt-1 text-sm text-danger">
            {photoError}
          </p>
        )}
        {photos.length > 0 && (
          <div className="mt-3 grid max-w-md grid-cols-3 gap-2">
            {photos.map((photo, index) => (
              <figure
                key={index}
                className="relative overflow-hidden rounded-control"
              >
                <div className="relative aspect-[4/3]">
                  <Image
                    src={photo}
                    alt=""
                    fill
                    sizes="160px"
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <button
                  type="button"
                  aria-label={`Remove photo ${index + 1}`}
                  onClick={() =>
                    setPhotos((previous) =>
                      previous.filter((_, i) => i !== index),
                    )
                  }
                  className="absolute top-1 right-1 inline-flex min-h-control min-w-control items-center justify-center rounded-full bg-white/95 text-sm font-semibold text-primary shadow-sm"
                >
                  ×
                </button>
              </figure>
            ))}
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-3 border-t border-border pt-4">
        <Button type="submit" disabled={busy}>
          {existing ? "Save changes" : "Save memory"}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Link href="/passport" className="home-text-link">
          Back to Passport
        </Link>
      </div>
    </form>
  );
}
