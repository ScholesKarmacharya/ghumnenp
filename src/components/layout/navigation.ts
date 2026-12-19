export type NavigationItem = { href: string; label: string };

// Parent-section context is a location, not a claim that a detail URL is the
// directory page. Keep matching bounded so unrelated/slightly similar paths
// never appear active. Homepage section tracking remains scroll-driven.
export function navigationCurrent(
  href: string,
  pathname: string,
  activeSection = "",
): "page" | "location" | undefined {
  if (activeSection) return activeSection === href ? "location" : undefined;
  if (pathname === href) return "page";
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
  { href: "/", label: "Home" },
  { href: "/#destinations", label: "Explore Destinations" },
  { href: "/packages", label: "Travel Packages" },
  { href: "/saved", label: "Saved trips" },
  { href: "/#trip-finder", label: "Find My Trip" },
  { href: "/#travel-guides", label: "Travel Guides" },
  { href: "/#for-agencies", label: "For agencies" },
  { href: "/account", label: "Account" },
];
