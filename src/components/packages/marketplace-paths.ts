import { compareBase, searchBase } from "@/features/packages/paths";

const slug = "[a-z0-9]+(?:-[a-z0-9]+)*";
export function isDetailPath(pathname: string, demo: boolean) {
  const pattern = demo
    ? `^${searchBase(true)}/${slug}/${slug}$`
    : `^/agencies/${slug}/packages/${slug}$`;
  return new RegExp(pattern).test(pathname);
}
export function isMarketplacePath(pathname: string, demo: boolean) {
  return (
    pathname === searchBase(demo) ||
    pathname === compareBase(demo) ||
    isDetailPath(pathname, demo)
  );
}
