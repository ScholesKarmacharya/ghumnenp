// Public, source-reviewed LEARNING DEMONSTRATION. Never an authoritative
// production answer bank. Future real scoring/questions must stay server-side.
import { districts, provinces } from "./districts";
export const bankVersion = "NP-learning-1" as const;
export const categoryTargets = {
  "Famous destinations": 200,
  "Districts and provinces": 150,
  "Mountains and trekking regions": 150,
  "Lakes, rivers and waterfalls": 150,
  "Temples and heritage sites": 150,
  "National parks and wildlife destinations": 100,
  "Lesser-known travel destinations": 100,
  "Towns and villages": 100,
} as const;
export type QuizCategory = keyof typeof categoryTargets;
export type LearningQuestion = {
  id: string;
  factKey: string;
  prompt: string;
  options: [string, string, string, string];
  answer: number;
  explanation: string;
  category: QuizCategory;
  difficulty: "easy" | "medium";
  language: "en";
  source: string;
  sourceLocator: string;
  reviewStatus: "source-reviewed";
  reviewedAt: string;
  version: typeof bankVersion;
  format: "multiple-choice" | "photo-clue" | "clue";
  photo?: "pokhara";
};
const nrb =
  "https://www.nrb.org.np/contents/uploads/2024/10/Technical_Note_CPI-_Nepal.pdf";
const pilgrimage = "https://ntb.gov.np/en/pilgrimage-sites";
const meta = {
  difficulty: "easy",
  language: "en",
  reviewStatus: "source-reviewed",
  reviewedAt: "2026-12-21",
  version: bankVersion,
  format: "multiple-choice",
} as const;
function choices(
  correct: string,
  others: readonly string[],
  offset: number,
): [string, string, string, string] {
  const three = [...new Set(others)].filter((v) => v !== correct).slice(0, 3);
  const all = [...three];
  all.splice(offset % 4, 0, correct);
  if (all.length !== 4) throw Error("Four distinct choices required");
  return all as [string, string, string, string];
}
const administrative: LearningQuestion[] = districts.map((district, index) => {
  const province = provinces.find((p) => p.id === district.province)!.name;
  const others = provinces
    .filter((p) => p.name !== province)
    .map((p) => p.name);
  const options = choices(
    province,
    [...others.slice(index % 3), ...others],
    index,
  );
  return {
    ...meta,
    id: `district-province-${district.id}`,
    factKey: `${district.id}:province`,
    prompt: `Which province includes ${district.name}?`,
    options,
    answer: options.indexOf(province),
    explanation: `${district.name} is in ${province} Province.`,
    category: "Districts and provinces",
    source: nrb,
    sourceLocator: "Annex 2(A), printed pages 12–13; district/province table",
  };
});
const temples = [
  ["Janaki Mandir", "Dhanusha"],
  ["Muktinath", "Mustang"],
  ["Manakamana Temple", "Gorkha"],
  ["Gosainkunda", "Rasuwa"],
  ["Pathivara", "Taplejung"],
  ["Taal Barahi", "Kaski"],
  ["Shaileshwari", "Doti"],
  ["Bageshwari", "Banke"],
  ["Swargadwari", "Pyuthan"],
  ["Chandannath", "Jumla"],
] as const;
const heritage: LearningQuestion[] = temples.map(([place, district], index) => {
  const options = choices(
    district,
    ["Kathmandu", "Kaski", "Mustang", "Dhanusha", "Rasuwa", "Ilam"],
    index,
  );
  return {
    ...meta,
    id: `heritage-${place.toLowerCase().replaceAll(" ", "-")}`,
    factKey: `${place}:district`,
    prompt: `Which district is home to ${place}?`,
    options,
    answer: options.indexOf(district),
    explanation: `Nepal Tourism Board lists ${place} in ${district}.`,
    source: pilgrimage,
    sourceLocator: "Regional pilgrimage-site list",
    category: "Temples and heritage sites",
    format: index % 2 ? "clue" : "multiple-choice",
  };
});
export const learningBank: readonly LearningQuestion[] = [
  ...administrative,
  ...heritage,
  {
    ...meta,
    id: "nepal-provinces",
    factKey: "nepal:province-count",
    prompt: "How many provinces make up Nepal?",
    options: ["Five", "Six", "Seven", "Eight"],
    answer: 2,
    explanation: "Nepal has seven provinces in its federal structure.",
    source: nrb,
    sourceLocator: "Annex 2(A), province column",
    category: "Districts and provinces",
  },
  {
    ...meta,
    id: "phewa-city",
    factKey: "phewa:city",
    prompt: "Phewa Lake is beside which city?",
    options: ["Pokhara", "Janakpur", "Dharan", "Biratnagar"],
    answer: 0,
    explanation: "Nepal Tourism Board describes Phewa among Pokhara's lakes.",
    source: "https://ntb.gov.np/pokhara",
    sourceLocator: "Opening destination description",
    category: "Lakes, rivers and waterfalls",
    format: "photo-clue",
    photo: "pokhara",
  },
  {
    ...meta,
    id: "everest-park",
    factKey: "everest:park",
    prompt: "Everest lies in which national park?",
    options: ["Chitwan", "Bardia", "Sagarmatha", "Rara"],
    answer: 2,
    explanation: "Everest is within Sagarmatha National Park.",
    source: "https://ntb.gov.np/everest",
    sourceLocator: "Sagarmatha National Park section",
    category: "Mountains and trekking regions",
  },
];
export function validateQuestionBank(bank: readonly LearningQuestion[]) {
  const errors: string[] = [];
  const ids = new Set<string>(),
    facts = new Set<string>(),
    prompts = new Set<string>();
  for (const q of bank) {
    const normalized = q.prompt.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
    if (ids.has(q.id) || facts.has(q.factKey) || prompts.has(normalized))
      errors.push(`Duplicate question/fact: ${q.id}`);
    ids.add(q.id);
    facts.add(q.factKey);
    prompts.add(normalized);
    if (
      q.options.length !== 4 ||
      new Set(q.options.map((o) => o.trim().toLowerCase())).size !== 4 ||
      q.answer < 0 ||
      q.answer > 3 ||
      !Number.isInteger(q.answer) ||
      q.prompt.length > 100 ||
      q.prompt.length < 5 ||
      !q.explanation ||
      !q.source.startsWith("https://") ||
      q.reviewStatus !== "source-reviewed"
    )
      errors.push(`Invalid reviewed question: ${q.id}`);
  }
  return errors;
}
if (validateQuestionBank(learningBank).length)
  throw Error("Learning question bank failed validation");
// Fixed order/version, complete three-question batches: every question appears
// exactly once per 30-day cycle. A content-version change starts a new cycle.
export const questionSets: readonly (readonly LearningQuestion[])[] =
  Array.from({ length: learningBank.length / 3 }, (_, i) =>
    learningBank.slice(i * 3, i * 3 + 3),
  );
const ordinal = (day: string) =>
  Math.floor(Date.parse(day + "T00:00:00Z") / 86400000);
export function dailySet(day: string) {
  return (
    ((ordinal(day) % questionSets.length) + questionSets.length) %
    questionSets.length
  );
}
export function monthlyQuestions(month: string) {
  const [year, m] = month.split("-").map(Number);
  const index = (year! * 12 + m! - 1) * 10;
  return Array.from(
    { length: 10 },
    (_, i) => learningBank[(index + i) % learningBank.length]!,
  );
}
