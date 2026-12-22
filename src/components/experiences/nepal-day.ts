"use client";
import { useSyncExternalStore } from "react";
import { nepalToday } from "@/features/search/query";
function subscribe(fn: () => void) {
  const timer = window.setInterval(fn, 1000);
  document.addEventListener("visibilitychange", fn);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", fn);
  };
}
// Stable prerender snapshot; never bake a build-day into the daily UI. Hydration
// reconciles to Nepal time and listens across midnight / background-tab resumes.
export function useNepalDay() {
  return useSyncExternalStore(
    subscribe,
    () => nepalToday(),
    () => "1970-01-01",
  );
}
