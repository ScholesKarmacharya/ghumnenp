"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { usePassport } from "@/components/experiences/passport";
import { useTogether } from "@/components/experiences/together";
import {
  localKeys,
  useLocalRecords,
} from "@/components/experiences/local-store";
import {
  challengeSchema,
  emptyChallenge,
} from "@/features/experiences/challenge";
import { passportProgress } from "@/features/experiences/passport";
import {
  favoriteDestinations,
  DESTINATIONS_KEY,
} from "@/features/discovery/local-planning";
import { nepalToday } from "@/features/search/query";
import {
  defaultNotificationPreferences,
  deriveNotifications,
  isWithinQuietHours,
  parseNotificationPreferences,
  type AppNotification,
  type NotificationPreferences,
} from "@/features/v5/notifications";

const STORE_KEY = "ghumne.notifications.v1";

type NotificationStore = {
  readIds: string[];
  dismissedIds: string[];
  preferences: NotificationPreferences;
};

function parseStore(raw: string | null): NotificationStore {
  const fallback: NotificationStore = {
    readIds: [],
    dismissedIds: [],
    preferences: defaultNotificationPreferences,
  };
  if (!raw) return fallback;
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object") return fallback;
    const record = data as Record<string, unknown>;
    const strings = (value: unknown) =>
      Array.isArray(value)
        ? value.filter((v): v is string => typeof v === "string")
        : [];
    return {
      readIds: strings(record.readIds),
      dismissedIds: strings(record.dismissedIds),
      preferences: parseNotificationPreferences(
        JSON.stringify(record.preferences ?? null),
      ),
    };
  } catch {
    return fallback;
  }
}

export function useNotifications() {
  const passport = usePassport();
  const together = useTogether();
  const challenge = useLocalRecords(
    localKeys.challenge,
    challengeSchema,
    emptyChallenge,
  );
  const [store, setStore] = useState<NotificationStore>({
    readIds: [],
    dismissedIds: [],
    preferences: defaultNotificationPreferences,
  });
  const [savedSlugs, setSavedSlugs] = useState<readonly string[]>([]);

  useEffect(() => {
    let mounted = true;
    void Promise.resolve().then(() => {
      if (!mounted) return;
      try {
        setStore(parseStore(window.localStorage.getItem(STORE_KEY)));
        setSavedSlugs(
          favoriteDestinations(
            window.localStorage.getItem(DESTINATIONS_KEY) ?? "",
          ),
        );
      } catch {
        // Defaults already in state.
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const persist = useCallback((next: NotificationStore) => {
    setStore(next);
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(next));
    } catch {
      // Device storage unavailable: state lasts this visit only.
    }
  }, []);

  const ready = passport.ready && together.ready && challenge.ready;
  const today = nepalToday();
  const items = useMemo<AppNotification[]>(() => {
    if (!ready) return [];
    const completedDays = new Set(
      challenge.data.attempts
        .filter((attempt) => attempt.completedAt !== null)
        .map((attempt) => attempt.day),
    );
    return deriveNotifications({
      memories: passport.data.memories,
      visitedDistricts: passportProgress(passport.data).visited,
      challengeCompletedDays: completedDays,
      today,
      nowIso: new Date().toISOString(),
      savedDestinationSlugs: savedSlugs,
      togetherTrips: together.data.drafts.map((draft) => ({
        id: draft.id,
        title: draft.title,
        start: draft.start,
      })),
      distribution: "development",
    });
  }, [ready, passport.data, challenge.data, together.data, savedSlugs, today]);

  const readSet = useMemo(() => new Set(store.readIds), [store.readIds]);
  const dismissedSet = useMemo(
    () => new Set(store.dismissedIds),
    [store.dismissedIds],
  );
  const visible = useMemo(
    () =>
      items.filter(
        (item) =>
          !dismissedSet.has(item.id) && store.preferences.enabled[item.kind],
      ),
    [items, dismissedSet, store.preferences.enabled],
  );
  const unread = useMemo(
    () => visible.filter((item) => !readSet.has(item.id)),
    [visible, readSet],
  );
  const quiet = isWithinQuietHours(store.preferences, new Date());

  const markRead = useCallback(
    (id: string) => {
      if (store.readIds.includes(id)) return;
      persist({ ...store, readIds: [...store.readIds, id] });
    },
    [persist, store],
  );
  const markAllRead = useCallback(() => {
    persist({
      ...store,
      readIds: [...new Set([...store.readIds, ...visible.map((i) => i.id)])],
    });
  }, [persist, store, visible]);
  const dismiss = useCallback(
    (id: string) => {
      if (store.dismissedIds.includes(id)) return;
      persist({ ...store, dismissedIds: [...store.dismissedIds, id] });
    },
    [persist, store],
  );
  const savePreferences = useCallback(
    (preferences: NotificationPreferences) => {
      persist({ ...store, preferences });
    },
    [persist, store],
  );

  return {
    ready,
    items: visible,
    unread,
    unreadCount: quiet ? 0 : unread.length,
    quiet,
    preferences: store.preferences,
    readIds: readSet,
    markRead,
    markAllRead,
    dismiss,
    savePreferences,
  };
}
