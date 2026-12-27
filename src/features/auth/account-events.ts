"use client";
export const ACCOUNT_EVENT_KEY = "ghumne.account-signout.v1";
const CHANNEL = "ghumne-account-events-v1";
export type AccountEvent =
  "logout_intent" | "signed_out" | "local_signed_out" | "session_changed";
type Notice = { type: AccountEvent; nonce: string };
function parse(value: unknown): Notice | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const p = value as Record<string, unknown>;
  return Object.keys(p).length === 2 &&
    [
      "logout_intent",
      "signed_out",
      "local_signed_out",
      "session_changed",
    ].includes(String(p.type)) &&
    typeof p.nonce === "string" &&
    p.nonce.length <= 64
    ? (p as Notice)
    : null;
}
export function storedSignout(): AccountEvent | null {
  try {
    return (
      parse(JSON.parse(localStorage.getItem(ACCOUNT_EVENT_KEY) ?? "null"))
        ?.type ?? null
    );
  } catch {
    return null;
  }
}
export function announceAccountEvent(type: AccountEvent) {
  const notice: Notice = { type, nonce: crypto.randomUUID() };
  try {
    if (type === "session_changed") localStorage.removeItem(ACCOUNT_EVENT_KEY);
    else localStorage.setItem(ACCOUNT_EVENT_KEY, JSON.stringify(notice));
  } catch {
    /* Storage is optional, never a source of authorization. */
  }
  window.dispatchEvent(new CustomEvent(CHANNEL, { detail: notice }));
  try {
    const channel = new BroadcastChannel(CHANNEL);
    channel.postMessage(notice);
    channel.close();
  } catch {
    /* Foreground revalidation remains mandatory. */
  }
}
export function subscribeAccountEvents(callback: (type: AccountEvent) => void) {
  const seen = new Set<string>();
  const receive = (value: unknown) => {
    const notice = parse(value);
    if (!notice || seen.has(notice.nonce)) return;
    seen.add(notice.nonce);
    if (seen.size > 64) seen.delete(seen.values().next().value!);
    callback(notice.type);
  };
  const local = (event: Event) => receive((event as CustomEvent).detail);
  const storage = (event: StorageEvent) => {
    if (event.key !== ACCOUNT_EVENT_KEY) return;
    if (event.newValue === null) {
      callback("session_changed");
      return;
    }
    try {
      receive(JSON.parse(event.newValue));
    } catch {
      /* Ignore malformed cross-tab input. */
    }
  };
  window.addEventListener(CHANNEL, local);
  window.addEventListener("storage", storage);
  let channel: BroadcastChannel | undefined;
  try {
    channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = (event) => receive(event.data);
  } catch {
    /* Optional browser capability. */
  }
  return () => {
    window.removeEventListener(CHANNEL, local);
    window.removeEventListener("storage", storage);
    channel?.close();
  };
}
