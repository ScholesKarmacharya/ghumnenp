"use client";
import { useMemo, useState, useSyncExternalStore } from "react";
import { z } from "zod";
import { useHydrated } from "@/components/ui/use-hydrated";
export const localKeys = {
  passport: "ghumne.passport.v1",
  challenge: "ghumne.challenge.v1",
  together: "ghumne.together.v1",
  personal: "ghumne.passport.personal.v1",
  claims: "ghumne.passport.claims.demo.v1",
  challengeV41: "ghumne.challenge.v41",
  challengeV42: "ghumne.challenge.v42",
  challengeV42Preview: "ghumne.challenge.v42.preview",
} as const;
const eventName = "ghumne:experiences";
const unavailable = "!unavailable";
const subscribe = (fn: () => void) => {
  const listener = (e: StorageEvent) => {
    if (
      e.key === null ||
      Object.values(localKeys).includes(
        e.key as (typeof localKeys)[keyof typeof localKeys],
      )
    )
      fn();
  };
  window.addEventListener("storage", listener);
  window.addEventListener(eventName, fn);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(eventName, fn);
  };
};
function read(key: string) {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return unavailable;
  }
}
export function decodeLocal<T>(
  raw: string,
  schema: z.ZodType<T>,
  empty: T,
): { data: T; error: string } {
  if (raw === unavailable)
    return {
      data: empty,
      error: "Device storage is unavailable. No changes can be saved.",
    };
  if (!raw) return { data: empty, error: "" };
  try {
    if (raw.length > 260000) throw Error();
    const result = schema.safeParse(JSON.parse(raw));
    if (result.success) return { data: result.data, error: "" };
  } catch {}
  return {
    data: empty,
    error:
      "Stored local data could not be read. Reset this feature to start again; it has not been overwritten.",
  };
}
export function useLocalRecords<T>(
  key: (typeof localKeys)[keyof typeof localKeys],
  schema: z.ZodType<T>,
  empty: T,
) {
  const ready = useHydrated();
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => "",
  );
  const parsed = useMemo(
    () => decodeLocal(raw, schema, empty),
    [raw, schema, empty],
  );
  const [notice, setNotice] = useState("");
  function update(change: (current: T) => T) {
    const current = decodeLocal(read(key), schema, empty);
    if (current.error) {
      setNotice(current.error);
      return false;
    }
    const result = schema.safeParse(change(current.data));
    if (!result.success) {
      setNotice(
        "The local change could not be saved. Check the fields or storage limits.",
      );
      return false;
    }
    try {
      const encoded = JSON.stringify(result.data);
      if (encoded.length > 260000) {
        setNotice(
          "The device record limit was reached. Shorten or remove local records before saving more.",
        );
        return false;
      }
      localStorage.setItem(key, encoded);
      window.dispatchEvent(new Event(eventName));
      setNotice("Saved privately on this device.");
      return true;
    } catch {
      setNotice("Device storage is unavailable or full. Nothing was saved.");
      return false;
    }
  }
  // Serialize same-origin challenge writes across cooperating tabs where Web Locks
  // exists. This remains resettable client state, never reward authorization.
  async function exclusive(change: (current: T) => T) {
    try {
      if (navigator.locks)
        return await navigator.locks.request(key, () => update(change));
      return update(change);
    } catch {
      setNotice(
        "The local save outcome could not be confirmed. Review this feature before trying again; no automatic retry was made.",
      );
      return false;
    }
  }
  function reset() {
    try {
      localStorage.removeItem(key);
      window.dispatchEvent(new Event(eventName));
      setNotice(
        "This feature's local records were cleared. Other Ghumne data was preserved.",
      );
    } catch {
      setNotice("Device storage could not be cleared.");
    }
  }
  return { ...parsed, ready, notice, update, exclusive, reset };
}
