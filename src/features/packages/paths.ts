import type { PublicPackage } from "./contracts";
import { searchParams, type PackageSearch } from "@/features/search/query";
export function searchBase(demo = false) {
  return demo ? "/ui-preview/marketplace" : "/packages";
}
export function compareBase(demo = false) {
  return `${searchBase(demo)}/compare`;
}
export function detailHref(
  item: Pick<PublicPackage, "agency" | "slug">,
  search: PackageSearch,
  demo = false,
) {
  const base = demo
    ? `${searchBase(true)}/${encodeURIComponent(item.agency.slug)}/${encodeURIComponent(item.slug)}`
    : `/agencies/${encodeURIComponent(item.agency.slug)}/packages/${encodeURIComponent(item.slug)}`;
  return `${base}?${searchParams(search)}`;
}
