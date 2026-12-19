import { afterEach, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import {
  databaseReadiness,
  publicPackageRepository,
  submitPackageInquiry,
} from "@/features/packages/repository.server";
import { searchPackages } from "@/features/search/service";
import { normalizePackageSearch } from "@/features/search/query";

afterEach(() => vi.unstubAllGlobals());
it("keeps live reads fail-closed without making a network request", async () => {
  const fetch = vi.fn(() => {
    throw Error("No hosted request permitted");
  });
  vi.stubGlobal("fetch", fetch);
  expect(databaseReadiness.ready).toBe(false);
  expect(
    await searchPackages(
      publicPackageRepository,
      normalizePackageSearch({ destination: "mustang", travelers: "4" }),
    ),
  ).toMatchObject({ status: "unavailable" });
  expect(fetch).not.toHaveBeenCalled();
});
it("does not collect or send an inquiry before readiness and consent gates are implemented", async () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  expect(await submitPackageInquiry()).toMatchObject({ status: "unavailable" });
  expect(fetch).not.toHaveBeenCalled();
});
