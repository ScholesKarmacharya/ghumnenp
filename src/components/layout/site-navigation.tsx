"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
import { useSavedTrips } from "@/components/packages/saved-trips";
import { cn } from "@/lib/utils/cn";

import { navigationCurrent, type NavigationItem } from "./navigation";

type NavigationProps = { items: readonly NavigationItem[] };

function ResponsiveNavigation({
  items,
  pathname,
}: NavigationProps & { pathname: string }) {
  const { trips: savedTrips } = useSavedTrips();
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

  function links() {
    return items.map(({ href, label }) => {
      const current = navigationCurrent(href, pathname, activeSection);
      const savedCount = href === "/saved" ? savedTrips.length : 0;
      return (
        <li
          key={href}
          className={
            href === "/"
              ? "lg:hidden"
              : href === "/#for-agencies"
                ? "xl:hidden"
                : undefined
          }
        >
          <Link
            href={href}
            prefetch={href === "/account" ? false : undefined}
            data-planner-navigation={
              href.split("#")[1] === "trip-finder" ? "" : undefined
            }
            onClick={activateLink}
            aria-current={current}
            className={cn(
              "home-nav-link flex min-h-control min-w-0 items-center rounded-pill border border-transparent px-3.5 py-2 text-sm font-medium transition-colors hover:bg-home-inset hover:text-primary lg:px-3 xl:px-3.5",
              href === "/#trip-finder" && "home-planning-link",
              current
                ? "bg-primary font-semibold text-white shadow-sm hover:bg-primary-hover hover:text-white"
                : "text-foreground",
            )}
          >
            {label}
            {savedCount > 0 && (
              <>
                <span
                  aria-hidden="true"
                  className={cn(
                    "ml-2 inline-flex min-w-6 items-center justify-center rounded-pill px-1.5 py-0.5 text-xs font-bold",
                    current ? "bg-white text-primary" : "bg-accent text-white",
                  )}
                >
                  {savedCount}
                </span>
                <span className="sr-only">, {savedCount} saved</span>
              </>
            )}
          </Link>
        </li>
      );
    });
  }

  return (
    <>
      <nav
        aria-label="Primary"
        className="hidden min-w-0 lg:block lg:justify-self-end"
      >
        <ul className="flex flex-wrap justify-end gap-1 xl:gap-2">{links()}</ul>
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
          ref={trigger}
          variant="secondary"
          className="px-3! text-sm!"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={open ? "Close navigation" : "Open navigation"}
          onClick={() => {
            setPlannerVisit(null);
            setOpen((value) => !value);
          }}
        >
          {open ? "Close" : "Menu"}
        </Button>
        <nav
          id={panelId}
          aria-label="Mobile"
          hidden={!open}
          className="absolute inset-x-0 top-full max-h-[calc(100svh-5rem)] overflow-y-auto overscroll-contain rounded-b-card border-b border-border bg-surface px-5 py-4 shadow-lift"
        >
          <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">{links()}</ul>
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
