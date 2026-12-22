// Unit-test inputs only. Never imported by application routes or repositories.
import { demoPackage, DEMO_NOW } from "@/components/dev/marketplace-fixtures";
import type {
  PackageCandidate,
  PublicPackageRepository,
} from "@/features/packages/contracts";

export const detailScenarios = [
  "detail-draft",
  "detail-paused",
  "detail-archived",
  "detail-inactive-agency",
  "detail-expired-subscription",
  "detail-unapproved",
  "detail-strict-policy",
  "detail-extended-policy",
] as const;
export type DetailScenario = (typeof detailScenarios)[number];
export function detailScenarioRepository(
  mode: DetailScenario,
): PublicPackageRepository {
  const states = {
    "detail-draft": "draft",
    "detail-paused": "paused",
    "detail-archived": "archived",
  } as const;
  return {
    async candidates() {
      const items: PackageCandidate[] = Array.from(
        { length: 12 },
        (_, index) => {
          const item = demoPackage(index);
          if (mode in states)
            item.eligibility.packageState = states[mode as keyof typeof states];
          if (mode === "detail-inactive-agency")
            item.eligibility.agencyActive = false;
          if (mode === "detail-expired-subscription")
            item.eligibility.endsAt = DEMO_NOW;
          if (mode === "detail-unapproved")
            item.eligibility.revisionApproved = false;
          if (mode === "detail-strict-policy")
            item.reconfirmedAt = "2026-10-18T12:00:00.000Z";
          if (mode === "detail-extended-policy")
            item.reconfirmedAt = "2026-09-01T12:00:00.000Z";
          return item;
        },
      );
      return {
        status: "ready",
        complete: true,
        items,
        policy: {
          reconfirmationDays:
            mode === "detail-strict-policy"
              ? 1
              : mode === "detail-extended-policy"
                ? 60
                : 30,
        },
      };
    },
  };
}
