import { moneyFromNpr, validDate, nepalToday } from "@/features/search/query";
export const plannerSteps = [
  "Travel interests",
  "Destination & departure",
  "Duration & dates",
  "Group budget",
  "Travelers",
  "Review",
] as const;
export function additionalPlannerFields(data: FormData, today = nepalToday()) {
  const errors: Record<string, string> = {};
  const start = String(data.get("startsOn") ?? ""),
    end = String(data.get("endsOn") ?? "");
  if (start && (!validDate(start) || start < today))
    errors.startsOn = "Choose a valid date today or later in Nepal.";
  if (end && (!validDate(end) || !start || end < start))
    errors.endsOn = "Choose a return date on or after departure.";
  const customBudget = String(data.get("customBudget") ?? "").trim();
  if (customBudget && moneyFromNpr(customBudget) === null)
    errors.customBudget =
      "Enter a nonnegative NPR amount with at most two decimal places.";
  const customHub = String(data.get("customHub") ?? "").trim();
  if (customHub.length > 100 || /[\r\n]/.test(customHub))
    errors.customHub =
      "Keep the departure note to one line under 100 characters.";
  const group = String(data.get("groupType") ?? "");
  const groupType = ["Solo", "Couple", "Family", "Friends", "Group"].includes(
    group,
  )
    ? group
    : "Not specified";
  return {
    errors,
    lines: [
      start ? `Requested departure: ${start}` : "Dates: flexible",
      ...(end ? [`Requested return: ${end}`] : []),
      ...(customHub
        ? [`Custom departure note: ${customHub} (brief only)`]
        : []),
      ...(customBudget
        ? [
            `Custom maximum group budget: NPR ${customBudget} (preference, overrides the preset maximum in discovery)`,
          ]
        : []),
      `Group type preference: ${groupType}`,
    ],
    customBudget,
  };
}
