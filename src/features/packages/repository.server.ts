import "server-only";
import type { PublicPackageRepository, Readiness } from "./contracts";

// Intentionally no environment/query toggle or database client. Only a reviewed
// code change after hosted verification can enable a live adapter.
export const databaseReadiness: Readiness = {
  ready: false,
  reason: "database_not_verified",
  message:
    "Agency package discovery is being prepared. Published offers are not available here yet. You can keep refining your search or create a personal trip brief.",
};
export const publicPackageRepository: PublicPackageRepository = {
  async candidates() {
    return { status: "unavailable", message: databaseReadiness.message };
  },
};
export async function submitPackageInquiry() {
  return {
    status: "unavailable" as const,
    message:
      "Agency inquiries are not open yet. No personal information has been collected or sent.",
  };
}
