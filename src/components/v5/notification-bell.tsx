"use client";

import Link from "next/link";

import { Icon } from "@/components/home/icon";
import { useNotifications } from "./use-notifications";

export function NotificationBell() {
  const { unreadCount, quiet } = useNotifications();
  return (
    <Link
      href="/account/notifications"
      aria-label={
        unreadCount > 0
          ? `Travel alerts, ${unreadCount} unread`
          : "Travel alerts"
      }
      className="relative inline-flex size-[44px] shrink-0 items-center justify-center rounded-full text-primary transition-colors hover:bg-home-inset"
    >
      <Icon name="bell" className="size-5" />
      {unreadCount > 0 && (
        <span
          aria-hidden="true"
          className="absolute top-0.5 right-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-scarlet px-1 py-0.5 text-[11px] font-bold text-white"
        >
          {unreadCount > 9 ? "9+" : unreadCount}
        </span>
      )}
      {quiet && unreadCount === 0 && (
        <span className="sr-only">Quiet hours are on</span>
      )}
    </Link>
  );
}
