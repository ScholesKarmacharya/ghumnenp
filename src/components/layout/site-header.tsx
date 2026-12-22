import { T } from "@/components/discovery/locale";
import { NotificationBell } from "@/components/v5/notification-bell";
import { BrandLink } from "./brand-link";
import Link from "next/link";
import { primaryNavigation, type NavigationItem } from "./navigation";
import { SiteNavigation } from "./site-navigation";

export function SiteHeader({
  items = primaryNavigation,
}: {
  items?: readonly NavigationItem[];
}) {
  return (
    <header
      data-site-header
      className="home-site-header sticky top-0 z-50 border-b-0 bg-background/85 backdrop-blur-md"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-3 focus:text-primary"
      >
        Skip to content
      </a>
      <div className="home-container home-header-container flex min-h-20 items-center justify-between gap-y-3 py-3 lg:grid lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-4 xl:grid-cols-[auto_minmax(0,1fr)_auto]">
        <BrandLink logo />
        <SiteNavigation items={items} />
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <NotificationBell />
          <Link
            href="/#for-agencies"
            className="group hidden shrink-0 items-center gap-2.5 font-display text-lg font-semibold text-scarlet xl:inline-flex"
          >
            <T>{"For agencies"}</T>
            <span
              aria-hidden="true"
              className="inline-flex size-8 items-center justify-center rounded-full border-2 border-scarlet transition-transform group-hover:translate-x-0.5"
            >
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M7 17L17 7M9 7h8v8" />
              </svg>
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
