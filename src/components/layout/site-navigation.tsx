"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import dolpoGuide from "../../../public/images/home/dolpo-guide.webp";
import {
  useEffect,
  useLayoutEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import {
  isPlainPlannerActivation,
  isSamePlannerHref,
  PLANNER_VISIT_EVENT,
} from "@/components/home/home-enhancements";

import { Button } from "@/components/ui/button";
import { LanguageSelect, useLocale } from "@/components/discovery/locale";
import { useHydrated } from "@/components/ui/use-hydrated";
import { useSavedTrips } from "@/components/packages/saved-trips";
import { cn } from "@/lib/utils/cn";

import { navigationCurrent, type NavigationItem } from "./navigation";

type NavigationProps = { items: readonly NavigationItem[] };

function ResponsiveNavigation({
  items,
  pathname,
}: NavigationProps & { pathname: string }) {
  const { trips: savedTrips } = useSavedTrips();
  const ready = useHydrated();
  const { t } = useLocale();
  const [megaOpen, setMegaOpen] = useState(false);
  const megaCloseTimer = useRef<number | undefined>(undefined);
  const discoverLink = useRef<HTMLAnchorElement>(null);
  function openMega() {
    window.clearTimeout(megaCloseTimer.current);
    setMegaOpen(true);
  }
  function scheduleCloseMega() {
    window.clearTimeout(megaCloseTimer.current);
    megaCloseTimer.current = window.setTimeout(() => setMegaOpen(false), 150);
  }
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const panelId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const mobile = useRef<HTMLDivElement>(null);
  const [plannerVisit, setPlannerVisit] = useState<{
    href: string;
    focused: Element | null;
  } | null>(null);
  const handledVisit = useRef(plannerVisit);

  useLayoutEffect(() => {
    if (open || !plannerVisit || handledVisit.current === plannerVisit) return;
    handledVisit.current = plannerVisit;
    // One explicit activation, after React has hidden the menu. If another
    // control acquired focus in the meantime, do not take it back.
    if (
      document.activeElement !== plannerVisit.focused &&
      document.activeElement !== document.body
    )
      return;
    const visit = new CustomEvent(PLANNER_VISIT_EVENT, {
      cancelable: true,
      detail: { href: plannerVisit.href },
    });
    if (document.dispatchEvent(visit)) {
      // The homepage boundary may still be hydrating. Keep native fragment
      // focus/scroll, then retain the opaque route state on that new entry.
      // A bare hash assignment leaves null state, which App Router ignores
      // on Back. The homepage layout effect completes the pending deep link.
      if (
        isSamePlannerHref(plannerVisit.href, location.href) &&
        location.hash !== "#trip-finder"
      ) {
        const state = window.history.state;
        location.hash = "trip-finder";
        window.history.replaceState(state, "", location.href);
      }
    }
  }, [open, plannerVisit]);

  function activateLink(event: MouseEvent<HTMLAnchorElement>) {
    if (
      isPlainPlannerActivation(event) &&
      isSamePlannerHref(event.currentTarget.href, location.href)
    ) {
      event.preventDefault();
      setPlannerVisit({
        href: event.currentTarget.href,
        focused: document.activeElement,
      });
    } else setPlannerVisit(null);
    setOpen(false);
  }

  useEffect(() => {
    const header = document.querySelector<HTMLElement>("[data-site-header]");
    const sectionLinks = items.filter(({ href }) =>
      href.startsWith(`${pathname}#`),
    );
    let frame = 0;
    function update() {
      frame = 0;
      header?.toggleAttribute("data-scrolled", window.scrollY > 16);
      const boundary = (header?.getBoundingClientRect().bottom ?? 80) + 80;
      let current = "";
      const sections = [
        ...document.querySelectorAll<HTMLElement>("main section[id]"),
      ];
      for (const { href } of sectionLinks) {
        const element = sections.find(
          (section) =>
            section.id === href.split("#")[1] &&
            section.getClientRects().length > 0,
        );
        if (element && element.getBoundingClientRect().top <= boundary)
          current = href;
      }
      setActiveSection(current);
    }
    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      header?.removeAttribute("data-scrolled");
    };
  }, [items, pathname]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setPlannerVisit(null);
        setOpen(false);
        trigger.current?.focus();
      }
    }
    function onPointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !mobile.current?.contains(event.target)
      ) {
        setPlannerVisit(null);
        setOpen(false);
      }
    }
    function onViewportChange(event: MediaQueryListEvent) {
      if (event.matches) {
        setPlannerVisit(null);
        setOpen(false);
      }
    }
    const desktop = window.matchMedia("(min-width: 64rem)");
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    desktop.addEventListener("change", onViewportChange);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      desktop.removeEventListener("change", onViewportChange);
    };
  }, [open]);

  function links(group: "main" | "discover" = "main") {
    return items
      .filter((item) => (group === "discover" ? item.discover : !item.discover))
      .map(({ href, label }) => {
        const current = navigationCurrent(href, pathname, activeSection);
        const savedCount = href === "/saved" ? savedTrips.length : 0;
        return (
          <li
            key={href}
            className={href === "/#for-agencies" ? "xl:hidden" : undefined}
            onMouseEnter={href === "/discover" ? openMega : undefined}
            onMouseLeave={href === "/discover" ? scheduleCloseMega : undefined}
            onFocus={href === "/discover" ? openMega : undefined}
          >
            <Link
              ref={href === "/discover" ? discoverLink : undefined}
              href={href}
              aria-haspopup={href === "/discover" ? "true" : undefined}
              aria-expanded={href === "/discover" ? megaOpen : undefined}
              prefetch={href === "/account" ? false : undefined}
              data-planner-navigation={
                href.split("#")[1] === "trip-finder" ? "" : undefined
              }
              onClick={activateLink}
              aria-current={current}
              className={cn(
                "home-nav-link flex min-h-control min-w-0 items-center rounded-full border border-transparent px-3 py-2 text-sm font-medium transition-colors hover:bg-home-inset hover:text-primary lg:px-2.5 xl:px-3",
                href === "/#trip-finder" && "home-planning-link",
                current
                  ? "bg-primary font-semibold text-white shadow-sm hover:bg-primary-hover hover:text-white"
                  : "text-foreground",
              )}
            >
              {t(label)}
              {href === "/discover" && (
                <span aria-hidden="true" className="ml-1.5 text-xs">
                  ⌄
                </span>
              )}
              {savedCount > 0 && (
                <>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "ml-2 inline-flex min-w-6 items-center justify-center rounded-pill px-1.5 py-0.5 text-xs font-bold",
                      current
                        ? "bg-white text-primary"
                        : "bg-accent text-white",
                    )}
                  >
                    {savedCount}
                  </span>
                  <span className="sr-only">, {savedCount} saved</span>
                </>
              )}
            </Link>
            {href === "/discover" && (
              <div
                className={cn(
                  "absolute inset-x-0 top-full z-50 pt-3 transition-opacity duration-150",
                  megaOpen
                    ? "visible opacity-100"
                    : "invisible pointer-events-none opacity-0",
                )}
                onMouseEnter={openMega}
                onMouseLeave={scheduleCloseMega}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setMegaOpen(false);
                    discoverLink.current?.focus();
                  }
                }}
              >
                <div className="grid grid-cols-[160px_180px_1fr_280px] overflow-hidden rounded-card bg-[#eceae6] text-left shadow-lift ring-1 ring-black/10">
                  <div className="flex flex-col justify-end p-6">
                    <p className="font-display text-2xl leading-tight text-foreground">
                      Looking for a journey?
                    </p>
                    <p className="mt-2 font-display text-[2rem] leading-[1.05] font-medium whitespace-nowrap text-foreground uppercase">
                      <span className="block">Where</span>
                      <span className="block">to?</span>
                    </p>
                  </div>
                  <ul className="space-y-1 border-l border-black/10 p-5">
                    {(
                      [
                        ["mustang", "Mustang"],
                        ["pokhara", "Pokhara"],
                        ["chitwan", "Chitwan"],
                        ["annapurna", "Annapurna"],
                        ["langtang", "Langtang"],
                        ["rara", "Rara"],
                        ["bandipur", "Bandipur"],
                        ["everest", "Everest"],
                      ] as const
                    ).map(([slug, name], index) => (
                      <li key={slug}>
                        <Link
                          href={`/packages?destination=${slug}`}
                          className={cn(
                            "inline-flex min-h-control items-center font-display text-lg underline-offset-4 hover:underline",
                            index === 0 ? "text-scarlet" : "text-foreground",
                          )}
                        >
                          {name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="border-l border-black/10 p-6">
                    <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
                      {(
                        [
                          ["Jomsom", "mustang"],
                          ["Kagbeni", "mustang"],
                          ["Muktinath", "mustang"],
                          ["Marpha", "mustang"],
                          ["Phewa Lake", "pokhara"],
                          ["Sauraha", "chitwan"],
                          ["Namche Bazaar", "everest"],
                          ["Bandipur Bazaar", "bandipur"],
                        ] as const
                      ).map(([name, slug]) => (
                        <li key={name}>
                          <Link
                            href={`/packages?destination=${slug}`}
                            className="inline-flex min-h-control items-center text-sm text-foreground underline-offset-4 hover:text-primary hover:underline"
                          >
                            {name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-4">
                      <Link
                        href="/packages"
                        className="text-sm font-medium text-foreground underline underline-offset-4"
                      >
                        Discover all journeys in Nepal
                      </Link>
                      <Link
                        href="/packages"
                        className="inline-flex min-h-control items-center gap-2 rounded-control bg-scarlet px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-scarlet-dark"
                      >
                        View all journeys
                        <span aria-hidden="true">↗</span>
                      </Link>
                    </div>
                  </div>
                  <div className="relative min-h-64">
                    <Image
                      src={dolpoGuide}
                      alt=""
                      fill
                      sizes="300px"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                    <p className="absolute bottom-14 left-1/2 -translate-x-1/2 font-display text-3xl font-medium tracking-wide text-white uppercase">
                      Nepal
                    </p>
                    <Link
                      href="/packages"
                      className="absolute bottom-4 left-1/2 inline-flex min-h-control -translate-x-1/2 items-center gap-2 rounded-control bg-white px-4 py-2 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-home-inset"
                    >
                      View on map
                      <span aria-hidden="true">↗</span>
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </li>
        );
      });
  }

  return (
    <>
      <nav
        aria-label="Primary"
        className="relative hidden min-w-0 lg:block lg:justify-self-end"
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setMegaOpen(false);
        }}
      >
        <ul className="flex flex-wrap items-center justify-end gap-1 rounded-full bg-white px-2 py-1.5 shadow-lift ring-1 ring-black/5 xl:gap-2">
          {links()}
          <li className="relative">
            <details
              data-discover-menu
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.currentTarget.open = false;
                  event.currentTarget.querySelector("summary")?.focus();
                }
              }}
            >
              <summary className="flex min-h-control cursor-pointer items-center rounded-full px-3 py-2 text-sm font-medium text-primary hover:bg-home-inset">
                <span>{t("Plan & explore")}</span>
                <span aria-hidden="true" className="ml-2">
                  ⌄
                </span>
              </summary>
              <ul className="absolute right-0 top-full z-50 grid w-64 max-w-[80vw] gap-1 rounded-control border border-border bg-surface p-3 shadow-lift">
                {links("discover")}
              </ul>
            </details>
          </li>
          <li>
            <LanguageSelect />
          </li>
        </ul>
      </nav>
      <div
        ref={mobile}
        className="lg:hidden"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setOpen(false);
        }}
      >
        <Button
          data-native-menu-trigger
          ref={trigger}
          variant="secondary"
          disabled={!ready}
          className="px-3! text-sm!"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={t(
            open ? "Close navigation menu" : "Open navigation menu",
          )}
          onClick={() => {
            setPlannerVisit(null);
            setOpen((value) => !value);
          }}
        >
          {open ? "Close" : "Menu"}
        </Button>
        <noscript>
          <style>{`[data-native-menu-trigger] { display: none !important; }`}</style>
          <a
            href="/packages"
            className="inline-flex min-h-control items-center rounded-control px-3 text-sm font-semibold text-primary"
          >
            Browse packages
          </a>
        </noscript>
        <nav
          id={panelId}
          aria-label="Mobile"
          hidden={!open}
          className="absolute inset-x-0 top-full max-h-[calc(100svh-5rem)] overflow-y-auto overscroll-contain rounded-b-card border-b border-border bg-surface px-5 py-4 shadow-lift"
        >
          <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">{links()}</ul>
          <div className="mt-3 border-t border-border pt-3">
            <p className="px-3 py-2 text-sm font-semibold text-muted">
              {t("Plan & explore")}
            </p>
            <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {links("discover")}
            </ul>
          </div>
          <div className="mt-3 border-t border-border pt-3">
            <LanguageSelect />
          </div>
        </nav>
      </div>
    </>
  );
}

export function SiteNavigation(props: NavigationProps) {
  const pathname = usePathname();
  // A route change remounts the menu in its closed state.
  return <ResponsiveNavigation key={pathname} {...props} pathname={pathname} />;
}
