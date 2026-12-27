import type { PackageCandidate, Quote } from "@/features/packages/contracts";
import { validDate, nepalToday } from "@/features/search/query";

export const MAX_MONEY_MINOR = 9000000000000000;
const zero = BigInt(0),
  ceiling = BigInt(MAX_MONEY_MINOR);
function money(value: number) {
  return Number.isSafeInteger(value) && value >= 0 && value <= MAX_MONEY_MINOR;
}
export function currentPeriod(from: string, until: string, now: string) {
  const time = Date.parse(now);
  return Date.parse(from) <= time && time < Date.parse(until);
}
export function formatNpr(value: number) {
  if (!money(value)) return "Request Quote";
  const amount = BigInt(value);
  return `NPR ${(amount / BigInt(100)).toLocaleString("en-NP")}.${String(amount % BigInt(100)).padStart(2, "0")}`;
}
export function tripEnd(start: string, days: number) {
  const d = new Date(`${start}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days - 1);
  return d.toISOString().slice(0, 10);
}
// Pure V1 arithmetic shared by matching/comparison. Local tests are a reference
// implementation of the draft SQL, not evidence the hosted quote RPC is correct.
// Live integration must compare/revalidate using public.quote_package.
export function quoteGroup(
  item: PackageCandidate,
  travelers: number,
  startsOn: string,
  now: string,
): Quote {
  const incomplete = (reason: string): Quote => ({ complete: false, reason });
  if (
    !Number.isFinite(Date.parse(now)) ||
    (startsOn && (!validDate(startsOn) || startsOn < nepalToday(new Date(now))))
  )
    return incomplete("Choose a valid future travel date.");
  if (
    !Number.isInteger(travelers) ||
    travelers < 1 ||
    travelers > 10000 ||
    travelers < item.minTravelers ||
    travelers > item.maxTravelers
  )
    return incomplete("Group size is outside this package’s limits.");
  if (
    !Number.isInteger(item.days) ||
    item.days < 1 ||
    item.days > 365 ||
    !Number.isInteger(item.nights) ||
    item.nights < 0 ||
    item.nights >= item.days
  )
    return incomplete("Duration needs review.");
  const end = startsOn ? tripEnd(startsOn, item.days) : "";
  const rules = item.priceRules.filter(
    (rule) =>
      travelers >= rule.minTravelers &&
      travelers <= rule.maxTravelers &&
      currentPeriod(rule.salesFrom, rule.salesUntil, now) &&
      (startsOn
        ? (!rule.travelFrom || rule.travelFrom <= startsOn) &&
          (!rule.travelUntil || rule.travelUntil >= end)
        : rule.travelFrom === null && rule.travelUntil === null),
  );
  if (rules.length !== 1)
    return incomplete(
      "No single current price rule applies to this group and dates.",
    );
  const rule = rules[0]!;
  if (
    !money(rule.baseMinor) ||
    !["per_person", "per_group"].includes(rule.basis)
  )
    return incomplete("Pricing needs review.");
  let total =
    BigInt(rule.baseMinor) *
    BigInt(rule.basis === "per_person" ? travelers : 1);
  for (const fee of rule.fees) {
    if (!["included", "mandatory", "optional"].includes(fee.classification))
      return incomplete("Unsupported discount or fee type.");
    if (fee.amountMinor !== null && !money(fee.amountMinor))
      return incomplete("Invalid fee amount.");
    if (fee.classification !== "mandatory") continue;
    if (fee.amountMinor === null)
      return incomplete("A required charge needs an agency quote.");
    if (
      !["person", "group"].includes(fee.unit) ||
      !["trip", "day", "night"].includes(fee.frequency)
    )
      return incomplete("Fee units need review.");
    const quantity =
      (fee.unit === "person" ? travelers : 1) *
      (fee.frequency === "day"
        ? item.days
        : fee.frequency === "night"
          ? item.nights
          : 1);
    total += BigInt(fee.amountMinor) * BigInt(quantity);
  }
  if (total < zero || total > ceiling)
    return incomplete("Quote exceeds the supported amount.");
  return {
    complete: true,
    totalMinor: Number(total),
    currency: "NPR",
    basis: rule.basis,
    baseMinor: rule.baseMinor,
    fees: rule.fees.map(
      ({ label, classification, amountMinor, unit, frequency }) => ({
        label,
        classification,
        amountMinor,
        unit,
        frequency,
      }),
    ),
    ruleId: rule.id,
    travelers,
    wholeTripBudgetKnown: !item.necessaryExclusionsUnpriced,
  };
}
