// Test infrastructure only. Ports are individual owned services, never ranges.
export const testPorts = [3126, 3127, 3132, 3133, 3134, 3135] as const;
export const resolverRules =
  "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1";
export const priorResolverRules =
  "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost";
export function browserProxy(connected: boolean, configured?: string) {
  const server = `http://127.0.0.1:${connected ? 3132 : 3127}`;
  if (configured !== undefined && configured !== server)
    throw Error("Unexpected isolated proxy configuration");
  // Chromium otherwise has an implicit direct bypass for loopback targets.
  return { server, bypass: "<-loopback>" };
}
export function localHttpTarget(value: string | undefined) {
  try {
    const url = new URL(value ?? "");
    if (
      !["http://localhost:3126", "http://127.0.0.1:3126"].includes(
        url.origin,
      ) ||
      url.username ||
      url.password ||
      url.hash
    )
      return null;
    return { path: url.pathname + url.search, host: url.host };
  } catch {
    return null;
  }
}
// Literal authorities only: no URL parsing/normalization, DNS aliases,
// userinfo, alternative address encodings or destination-derived upstream.
export function ownedHttpConnectAuthority(value: unknown): boolean {
  return value === "localhost:3126" || value === "127.0.0.1:3126";
}
