// Travel Journal sidecar: companions + locally held photographs for
// Passport memories. Bounded so device storage stays healthy; photos are
// compressed data URLs kept only in this browser.

export type JournalExtras = {
  photos: string[]; // data URLs (jpeg)
  companions: string[];
};

export const JOURNAL_EXTRAS_KEY = "ghumne.journal-extras.v1";
export const MAX_JOURNAL_PHOTOS_PER_ENTRY = 3;
export const MAX_PHOTO_DATA_URL_CHARS = 450_000;
const MAX_TOTAL_CHARS = 3_500_000;

export type JournalExtrasMap = Record<string, JournalExtras>;

function parseEntry(raw: unknown): JournalExtras | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const photos = Array.isArray(record.photos)
    ? record.photos.filter(
        (photo): photo is string =>
          typeof photo === "string" &&
          photo.startsWith("data:image/") &&
          photo.length <= MAX_PHOTO_DATA_URL_CHARS,
      )
    : [];
  const companions = Array.isArray(record.companions)
    ? record.companions.filter(
        (name): name is string =>
          typeof name === "string" && !!name.trim() && name.length <= 40,
      )
    : [];
  if (photos.length === 0 && companions.length === 0) return null;
  return {
    photos: photos.slice(0, MAX_JOURNAL_PHOTOS_PER_ENTRY),
    companions: companions.slice(0, 8),
  };
}

export function parseJournalExtras(raw: string | null): JournalExtrasMap {
  if (!raw) return {};
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};
    const out: JournalExtrasMap = {};
    for (const [key, value] of Object.entries(
      data as Record<string, unknown>,
    )) {
      const parsed = parseEntry(value);
      if (parsed) out[key] = parsed;
    }
    return out;
  } catch {
    return {};
  }
}

export function serializeJournalExtras(map: JournalExtrasMap): string {
  return JSON.stringify(map);
}

export function journalExtrasFit(map: JournalExtrasMap): boolean {
  return JSON.stringify(map).length <= MAX_TOTAL_CHARS;
}

export const MAX_PHOTO_SOURCE_BYTES = 8 * 1024 * 1024;

/** Downscale a picked photo to a bounded JPEG data URL for local storage. */
export async function compressPhoto(
  file: File,
  maxEdge = 1200,
): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file.");
  if (file.size > MAX_PHOTO_SOURCE_BYTES)
    throw new Error("That photo is larger than 8 MB. Choose a smaller file.");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Photo processing is unavailable here.");
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
  if (dataUrl.length > MAX_PHOTO_DATA_URL_CHARS)
    throw new Error("That photo is still too large after compression.");
  return dataUrl;
}
