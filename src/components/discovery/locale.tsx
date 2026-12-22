"use client";
import { useEffect, useSyncExternalStore } from "react";
import { translated } from "@/features/discovery/translations";
const KEY = "ghumne.language.v1";
let memory: "en" | "ne" = "en";
const server = () => "en" as const;
function snapshot(): "en" | "ne" {
  try {
    const value = localStorage.getItem(KEY);
    return value === "ne" || value === "en" ? value : memory;
  } catch {
    return memory;
  }
}
function subscribe(fn: () => void) {
  const stored = (e: StorageEvent) => {
    if (e.key === KEY) fn();
  };
  window.addEventListener("storage", stored);
  window.addEventListener("ghumne:language", fn);
  return () => {
    window.removeEventListener("storage", stored);
    window.removeEventListener("ghumne:language", fn);
  };
}
export function useLocale() {
  const locale = useSyncExternalStore(subscribe, snapshot, server);
  return { locale, t: (text: string) => translated(text, locale) };
}
export function T({ children }: { children: string }) {
  const { t } = useLocale();
  return t(children);
}
export function LocaleDocument() {
  const { locale } = useLocale();
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return null;
}
export function LanguageSelect() {
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const { locale } = useLocale();
  return (
    <label className="inline-flex min-h-control min-w-0 max-w-full items-center gap-2 rounded-control border border-current/25 bg-surface px-3 text-sm text-primary">
      <span className="sr-only">Language / भाषा</span>
      <select
        disabled={!ready}
        aria-label="Language / भाषा"
        value={locale}
        onChange={(e) => {
          const next = e.currentTarget.value === "ne" ? "ne" : "en";
          memory = next;
          try {
            localStorage.setItem(KEY, next);
          } catch {}
          window.dispatchEvent(new Event("ghumne:language"));
        }}
        className="min-h-control w-full min-w-0 max-w-full bg-transparent font-semibold"
      >
        <option value="en">EN</option>
        <option value="ne">नेपाली · NP</option>
      </select>
    </label>
  );
}
