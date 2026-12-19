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
      className="home-site-header sticky top-0 z-50 bg-surface/95 backdrop-blur-md"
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
        <Link
          href="/#for-agencies"
          className="home-action hidden shrink-0 bg-primary px-5 py-2 text-white hover:bg-primary-hover xl:inline-flex"
        >
          For agencies
        </Link>
      </div>
    </header>
  );
}
