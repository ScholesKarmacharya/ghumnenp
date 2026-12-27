"use client";
import { useEffect, useState } from "react";
import {
  storedSignout,
  type AccountEvent,
} from "@/features/auth/account-events";
export function AccountSignoutNotice() {
  const [notice, setNotice] = useState<AccountEvent | null>(null);
  useEffect(() => {
    void Promise.resolve().then(() => setNotice(storedSignout()));
  }, []);
  if (!notice || notice === "session_changed") return null;
  return (
    <p
      role="status"
      className="rounded-control border border-border bg-surface-muted p-3 text-sm leading-relaxed text-primary"
    >
      {notice === "signed_out"
        ? "Signed out on this device. Existing access tokens may remain valid until they expire."
        : notice === "local_signed_out"
          ? "This browser's account session was cleared. Server session revocation could not be confirmed."
          : "Sign-out completion could not be confirmed. Account information has been hidden on this browser."}
    </p>
  );
}
