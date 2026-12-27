"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import { Icon, type IconName } from "@/components/home/icon";
import { useLocale } from "@/components/discovery/locale";
import { useHydrated } from "@/components/ui/use-hydrated";

export function MobileDock() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const { t } = useLocale();
  const [typing, setTyping] = useState(false);
  useLayoutEffect(() => {
    function update() {
      const active = document.activeElement;
      setTyping(
        active instanceof HTMLElement &&
          (active.closest("form[data-device-local-form]") !== null ||
            active.matches(
              'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]),textarea,[contenteditable="true"]',
            )),
      );
    }
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    // Native inputs can receive focus before this client boundary hydrates.
    // Install before paint: the dock must not become interactive before its
    // focus controller. Reconcile early native focus without stealing it.
    update();
    return () => {
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
    };
  }, []);
  const supported =
    pathname === "/" ||
    /^\/(discover|passport|challenge|together|destinations|packages|agencies|saved)(\/|$)/.test(
      pathname,
    ) ||
    pathname === "/account" ||
    pathname.startsWith("/ui-preview/marketplace");
  // The URL may change while this persistent layout boundary is still loading
  // (for example, Account -> Login -> Back). Its first client render must match
  // the server fallback, rather than hydrate a different pathname's nav tree.
  if (!hydrated || !supported) return null;
  const inMarketplace =
    pathname.startsWith("/packages") ||
    pathname.includes("/packages/") ||
    pathname.startsWith("/ui-preview/marketplace");
  const items: {
    href: string;
    label: string;
    icon: IconName;
    active: boolean;
  }[] = [
    {
      href: "/discover",
      label: "Discover",
      icon: "compass",
      active:
        pathname === "/" ||
        pathname.startsWith("/discover") ||
        pathname.startsWith("/destinations") ||
        inMarketplace ||
        pathname.startsWith("/agencies"),
    },
    {
      href: "/passport",
      label: "Passport",
      icon: "book",
      active: pathname.startsWith("/passport"),
    },
    {
      href: "/challenge",
      label: "Challenge",
      icon: "challenge",
      active: pathname.startsWith("/challenge"),
    },
    {
      href: "/together",
      label: "Together",
      icon: "people",
      active: pathname.startsWith("/together"),
    },
    {
      href: "/account",
      label: "Account",
      icon: "people",
      active: pathname === "/account",
    },
  ];
  return (
    <nav
      data-mobile-dock
      hidden={typing}
      aria-label={t("Mobile quick navigation")}
      className="v3-mobile-dock fixed right-0 bottom-0 left-0 z-40 border-t border-border bg-surface/95 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-lift backdrop-blur-md lg:hidden"
    >
      <ul className="grid min-w-0 grid-cols-5 gap-1">
        {items.map((item) => (
          <li key={item.label} className="min-w-0">
            <Link
              href={item.href}
              prefetch={item.label === "Account" ? false : undefined}
              aria-current={item.active ? "page" : undefined}
              className={`flex min-h-control min-w-0 flex-col items-center justify-center gap-1 rounded-control px-1 py-2 text-center text-xs leading-relaxed font-semibold [overflow-wrap:anywhere] ${item.active ? "bg-home-inset text-primary" : "text-muted hover:text-primary"}`}
            >
              <Icon name={item.icon} className="size-5 shrink-0" />
              <span className="max-w-full">{t(item.label)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
