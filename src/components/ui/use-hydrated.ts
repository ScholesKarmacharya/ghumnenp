"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const client = () => true;
const server = () => false;

// SSR never advertises a JavaScript-only action as ready. React switches this
// snapshot after attaching the controller, without a timeout or focus retry.
export function useHydrated() {
  return useSyncExternalStore(subscribe, client, server);
}
