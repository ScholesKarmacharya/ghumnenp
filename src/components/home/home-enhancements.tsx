"use client";

import { useLayoutEffect, useRef } from "react";
import {
  journeyPlannerHref,
  plannerPreferencesFromForm,
  type JourneyDestination,
} from "@/features/home/planning";

export const PLANNER_VISIT_EVENT = "ghumne:visit-planner";
export function isSamePlannerHref(href: string, current: string) {
  try {
    const target = new URL(href, current),
      location = new URL(current);
    return (
      target.origin === location.origin &&
      target.pathname === location.pathname &&
      target.search === location.search &&
      target.hash === "#trip-finder"
    );
  } catch {
    return false;
  }
}
export function isPlainPlannerActivation(
  event: Pick<
    MouseEvent,
    "button" | "metaKey" | "ctrlKey" | "shiftKey" | "altKey"
  >,
) {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

// Links keep native hrefs and motion never hides the server-rendered content.
// Keep the editorial sections on the server and browser behavior in one boundary.
export function HomeEnhancements() {
  const marker = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    // Query navigation remounts this enhancement. Keep selectors local to its
    // homepage instance rather than depending on document-wide section IDs.
    const root = marker.current?.closest("main");
    if (!root) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const header = document.querySelector<HTMLElement>("[data-site-header]");
    const planner = root.querySelector<HTMLFormElement>("[data-trip-planner]");
    const heroSearch =
      root.querySelector<HTMLFormElement>("[data-home-search]");
    // Both forms can hold unsent choices. The most recently edited field wins;
    // choosing an itinerary must not reset an explicit traveler preference.
    const heroOverrides = new Map<string, string>();
    function onPreferenceChange(event: Event) {
      const field = event.target;
      if (!(
        field instanceof HTMLInputElement || field instanceof HTMLSelectElement
      ))
        return;
      if (field.form === heroSearch) {
        const name = field.name === "departure" ? "hub" : field.name;
        heroOverrides.set(name, field.value);
      } else if (field.form === planner) {
        heroOverrides.delete(field.name);
      }
    }
    let highlightTimer: number | undefined;
    let releaseTimer: number | undefined;
    let highlightedPanel: HTMLElement | null = null;
    const animations = new Set<Animation>();

    function finderTarget() {
      const currentRoot = marker.current?.closest("main");
      const panel = currentRoot?.querySelector<HTMLElement>(
        "[data-finder-panel]",
      );
      const heading = panel?.querySelector<HTMLElement>("#finder-title");
      if (
        !currentRoot?.isConnected ||
        !panel ||
        !heading ||
        heading.closest("[hidden],[inert]") ||
        !heading.getClientRects().length ||
        getComputedStyle(heading).visibility === "hidden"
      )
        return null;
      return { panel, heading };
    }
    function visitFinder(smooth: boolean, target = finderTarget()) {
      if (!target) return false;
      const { panel, heading } = target;
      heading.focus({ preventScroll: true });
      window.scrollTo({
        top: Math.max(
          0,
          panel.getBoundingClientRect().top +
            window.scrollY -
            (header?.getBoundingClientRect().height ?? 80) -
            24,
        ),
        behavior: smooth && !motion.matches ? "smooth" : "auto",
      });
      if (highlightTimer !== undefined) return true;
      highlightedPanel = panel;
      panel.dataset.planningHighlighted = "true";
      highlightTimer = window.setTimeout(() => {
        delete panel.dataset.planningHighlighted;
        releaseTimer = window.setTimeout(() => {
          highlightTimer = undefined;
        }, 250);
      }, 1200);
      return true;
    }
    function followPlannerHref(href: string) {
      const target = finderTarget();
      if (!target || !isSamePlannerHref(href, location.href)) return false;
      const url = new URL(href, location.href);
      // Retain the opaque route state even before App Router's history patch
      // mounts. A fragment entry must remain restorable through Back/Forward.
      if (location.hash !== url.hash)
        window.history.pushState(window.history.state, "", url);
      return visitFinder(true, target);
    }
    function onPlannerVisit(event: Event) {
      if (
        event instanceof CustomEvent &&
        typeof event.detail?.href === "string" &&
        followPlannerHref(event.detail.href)
      )
        event.preventDefault();
    }

    function onPlanningLink(event: MouseEvent) {
      if (event.defaultPrevented || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link || link.hasAttribute("download") || link.target) return;
      // Header links own their React close -> layout-commit -> focus handoff.
      // Focusing here would nest a blur/React update inside click capture.
      if (link.hasAttribute("data-planner-navigation")) return;
      const destination = link.dataset.planningDestination as
        JourneyDestination | undefined;
      if (destination && root?.contains(link) && planner) {
        if (
          !planner.reportValidity() ||
          (heroOverrides.size > 0 && !heroSearch?.reportValidity())
        ) {
          event.preventDefault();
          return;
        }
        const data = new FormData(planner);
        for (const [name, value] of heroOverrides) data.set(name, value);
        link.href = journeyPlannerHref(
          destination,
          plannerPreferencesFromForm(data),
        );
      }
      if (!isPlainPlannerActivation(event) || event.type !== "click") return;
      if (isSamePlannerHref(link.href, location.href) && finderTarget()) {
        event.preventDefault();
        followPlannerHref(link.href);
      }
    }

    const seen = new WeakSet<Element>();
    const reveals = [...root.querySelectorAll<HTMLElement>("[data-reveal]")];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          seen.add(entry.target);
          if (motion.matches) continue;
          const animation = entry.target.animate(
            [
              { opacity: 0, transform: "translateY(16px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            {
              duration: 420,
              delay: Math.max(
                0,
                Math.min(
                  Number((entry.target as HTMLElement).dataset.reveal) || 0,
                  180,
                ),
              ),
              easing: "cubic-bezier(0.2, 0.7, 0.3, 1)",
              fill: "backwards",
            },
          );
          animations.add(animation);
          animation.onfinish = () => animations.delete(animation);
        }
      },
      { rootMargin: "0px 0px -32px 0px" },
    );

    function updateMotion() {
      for (const animation of animations) animation.cancel();
      animations.clear();
      observer.disconnect();
      for (const element of reveals) {
        if (seen.has(element)) continue;
        // Content already on screen never waits for an entrance animation.
        if (element.getBoundingClientRect().top < window.innerHeight) {
          seen.add(element);
        } else if (!motion.matches) observer.observe(element);
      }
    }
    updateMotion();
    motion.addEventListener("change", updateMotion);
    // Capture before Next Link's handler; different queries/routes retain their
    // normal navigation so destination preferences are never discarded.
    document.addEventListener("click", onPlanningLink, true);
    document.addEventListener(PLANNER_VISIT_EVENT, onPlannerVisit);
    root.addEventListener("change", onPreferenceChange, true);
    root.addEventListener("auxclick", onPlanningLink, true);
    root.addEventListener("contextmenu", onPlanningLink, true);
    // Hydration/deep-link completion is one attempt, never a polling focus loop.
    // Do not override someone who already focused a form while JS was loading.
    const active = document.activeElement;
    if (
      location.hash === "#trip-finder" &&
      (active === document.body ||
        active === document.documentElement ||
        active?.id === "trip-finder" ||
        active?.id === "main-content" ||
        active?.id === "finder-title" ||
        (active instanceof HTMLAnchorElement &&
          isSamePlannerHref(active.href, location.href)))
    )
      visitFinder(false);

    return () => {
      observer.disconnect();
      for (const animation of animations) animation.cancel();
      motion.removeEventListener("change", updateMotion);
      document.removeEventListener("click", onPlanningLink, true);
      document.removeEventListener(PLANNER_VISIT_EVENT, onPlannerVisit);
      root.removeEventListener("change", onPreferenceChange, true);
      root.removeEventListener("auxclick", onPlanningLink, true);
      root.removeEventListener("contextmenu", onPlanningLink, true);
      window.clearTimeout(highlightTimer);
      window.clearTimeout(releaseTimer);
      if (highlightedPanel) delete highlightedPanel.dataset.planningHighlighted;
    };
  }, []);

  return <span ref={marker} hidden aria-hidden="true" />;
}
