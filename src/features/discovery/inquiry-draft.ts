import { moneyFromNpr, nepalToday, validDate } from "@/features/search/query";
export function prepareInquiryDraft(
  data: FormData,
  context: { packageTitle: string; agencyName: string },
  today = nepalToday(),
) {
  const value = (key: string) => String(data.get(key) ?? "").trim();
  const name = value("name"),
    email = value("email"),
    phone = value("phone"),
    message = value("message"),
    startsOn = value("startsOn"),
    endsOn = value("endsOn"),
    budget = value("budget"),
    requirements = value("requirements"),
    preference = value("contactPreference");
  const travelers = Number(value("travelers"));
  const errors: Record<string, string> = {};
  if (!name || name.length > 100 || /[\r\n]/.test(name))
    errors.name = "Provide a name of up to 100 characters on one line.";
  if (
    email &&
    (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
  )
    errors.email =
      "Enter a valid email address or leave it blank for this local draft.";
  if (
    phone &&
    (phone.length < 6 ||
      phone.length > 40 ||
      !/^\+?[0-9][0-9 ()-]+$/.test(phone))
  )
    errors.phone = "Enter a valid phone number or leave it blank.";
  if (!Number.isInteger(travelers) || travelers < 1 || travelers > 10000)
    errors.travelers = "Enter a whole number of travelers from 1 to 10,000.";
  if (startsOn && (!validDate(startsOn) || startsOn < today))
    errors.startsOn = "Choose a valid departure date today or later in Nepal.";
  if (endsOn && (!validDate(endsOn) || !startsOn || endsOn < startsOn))
    errors.endsOn = "Choose a return date on or after departure.";
  if (budget && moneyFromNpr(budget) === null)
    errors.budget =
      "Enter a nonnegative group budget in NPR with at most two decimal places.";
  if (requirements.length > 4000)
    errors.requirements = "Keep requirements under 4,000 characters.";
  if (message.length > 4000)
    errors.message = "Keep your message under 4,000 characters.";
  if (!["Not selected", "Email", "Phone", "WhatsApp"].includes(preference))
    errors.contactPreference = "Choose a listed contact preference.";
  if (Object.keys(errors).length) return { errors, draft: "" };
  return {
    errors,
    draft: [
      `Agency: ${context.agencyName}`,
      `Package / request: ${context.packageTitle}`,
      `Travelers: ${travelers}`,
      `Preferred dates: ${startsOn || "Flexible"}${endsOn ? ` to ${endsOn}` : ""}`,
      `Total group budget preference: ${budget ? `NPR ${budget}` : "Not specified"}`,
      `Name: ${name}`,
      `Contact preference: ${preference}`,
      ...(email ? [`Email: ${email}`] : []),
      ...(phone ? [`Phone: ${phone}`] : []),
      ...(requirements ? ["", "Custom requirements:", requirements] : []),
      ...(message ? ["", "Additional message:", message] : []),
      "",
      "PRIVATE LOCAL DRAFT — nothing has been sent, no availability checked, no booking made.",
      "Contact details are optional for this draft. Real submission is unavailable and requires a separately reviewed integration.",
    ].join("\n"),
  };
}
