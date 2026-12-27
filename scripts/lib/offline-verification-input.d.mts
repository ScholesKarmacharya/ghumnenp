export type PinnedInput = { path: string; sha256: string; bytes?: number };
export type OfflineManifest = {
  applicationManifestSha256: string;
  inputs: PinnedInput[];
  unitFiles: string[];
};
export function hash(bytes: Uint8Array): string;
export function slash(value: string): string;
export function safeFile(root: string, relative: string): string;
export function verifyEntries(root: string, entries: PinnedInput[]): void;
export function verifySealedPacket(
  root: string,
  expectedSeal: string,
): { kind: string; files: PinnedInput[] };
export function readSealedCandidate(
  root: string,
  expectedSeal: string,
  workspace: string,
): {
  root: string;
  verificationRoot: string;
  appBytes: Uint8Array;
  offlineBytes: Uint8Array;
  application: { buildInputs: PinnedInput[] };
  offline: OfflineManifest;
  appSource: string;
  verificationSource: string;
  dependencyFiles: PinnedInput[];
  sealSha256: string;
  verificationSealSha256: string;
};
export function simulationInputs(): {
  root: string;
  app: string;
  manifest: OfflineManifest;
  application: { buildInputs: PinnedInput[] };
};
