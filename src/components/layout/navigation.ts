export type NavigationItem = {
  href: string;
  label: string;
  discover?: boolean;
};

// Parent-section context is a location, not a claim that a detail URL is the
// directory page. Keep matching bounded so unrelated/slightly similar paths
// never appear active. Homepage section tracking remains scroll-driven.
export function navigationCurrent(
  href: string,
  pathname: string,
  activeSection = "",
): "page" | "location" | undefined {
  if (activeSection) {
    if (href === "/discover" && pathname === "/") return "location";
    return activeSection === href ? "location" : undefined;
  }
  if (pathname === href) return "page";
  if (
    href === "/discover" &&
    (pathname === "/" ||
      /^\/(destinations|packages|agencies)(\/|$)/.test(pathname) ||
      pathname.startsWith("/ui-preview/marketplace"))
  )
    return "location";
  if (
    ["/passport", "/challenge", "/together"].includes(href) &&
    pathname.startsWith(`${href}/`)
  )
    return "location";
  if (
    (href === "/destinations" && pathname.startsWith("/destinations/")) ||
    (href === "/agencies" && /^\/agencies\/[^/]+\/?$/.test(pathname))
  )
    return "location";
  if (
    href === "/packages" &&
    (/^\/packages\//.test(pathname) ||
      /^\/agencies\/[a-z0-9]+(?:-[a-z0-9]+)*\/packages\/[a-z0-9]+(?:-[a-z0-9]+)*\/?$/.test(
        pathname,
      ) ||
      /^\/ui-preview\/marketplace(?:\/|$)/.test(pathname))
  )
    return "location";
  return undefined;
}

// Add routes when their feature tasks make them available.
export const primaryNavigation: readonly NavigationItem[] = [
  { href: "/discover", label: "Discover" },
  { href: "/passport", label: "Passport" },
  { href: "/challenge", label: "Challenge" },
  { href: "/together", label: "Together" },
  { href: "/saved", label: "Saved trips" },
  { href: "/#for-agencies", label: "For agencies" },
  { href: "/account", label: "Account" },
  { href: "/", label: "Home", discover: true },
  { href: "/destinations", label: "Explore Destinations", discover: true },
  { href: "/packages", label: "Travel Packages", discover: true },
  { href: "/#trip-finder", label: "Find My Trip", discover: true },
  { href: "/#travel-guides", label: "Travel Guides", discover: true },
];
