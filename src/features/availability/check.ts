import {
  V1_ELIGIBILITY_POLICY,
  type EligibilityPolicy,
  type PackageCandidate,
} from "@/features/packages/contracts";
import { tripEnd } from "@/features/pricing/group-quote";

export function checkAvailability(
  item: PackageCandidate,
  travelers: number,
  startsOn: string,
  now: string,
  policy: EligibilityPolicy = V1_ELIGIBILITY_POLICY,
) {
  if (!startsOn)
    return {
      confirmed: false,
      blocked: false,
      label: "Choose dates to check availability",
    };
  const end = tripEnd(startsOn, item.days);
  const relevant = item.availability.filter((row) =>
    row.kind === "fixed_departure"
      ? row.startsOn === startsOn && row.endsOn === end
      : row.startsOn <= startsOn && row.endsOn >= end,
  );
  const fresh = new Date(now).getTime() - policy.reconfirmationDays * 86400000;
  const confirmed = relevant.some(
    (row) =>
      row.status === "open" &&
      row.remaining !== null &&
      row.remaining >= travelers &&
      row.confirmedAt !== null &&
      Date.parse(row.confirmedAt) > fresh &&
      Date.parse(row.confirmedAt) <= Date.parse(now),
  );
  return {
    confirmed,
    blocked: relevant.some(
      (row) =>
        row.status === "closed" ||
        row.status === "sold_out" ||
        (row.remaining !== null && row.remaining < travelers),
    ),
    label: confirmed
      ? "Agency-reported availability · reconfirm before travel"
      : "Dates require agency confirmation",
  };
}
