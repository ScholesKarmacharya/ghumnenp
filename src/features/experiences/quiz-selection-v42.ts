import { bankV42, type Difficulty, type QuestionV42 } from "./quiz-bank-v42";
import { validDate } from "@/features/search/query";
export const difficultyMix = {
  daily: ["easy", "medium", "medium", "hard", "expert"],
  monthly: [
    "easy",
    "medium",
    "medium",
    "hard",
    "hard",
    "hard",
    "expert",
    "expert",
    "expert",
    "expert",
  ],
} as const;
export type QuizKind = keyof typeof difficultyMix;
const binaryFacts: Record<string, { statement: string; truth: boolean }> = {
  "v42-rara-viewpoint": {
    statement: "Chuchemara Hill offers a prominent view of Rara Lake.",
    truth: true,
  },
  "v42-ghodaghodi-type": {
    statement: "Ghodaghodi is a glacial lake.",
    truth: false,
  },
  "v42-lumbini-pillar-rock": {
    statement: "Lumbini’s Ashoka pillar is made of sandstone.",
    truth: true,
  },
};
const landmarkFacts = [
  "v42-hanuman-city",
  "v42-phewa-island",
  "v42-lumbini-pillar-emperor",
];
// Reproducible public demo rotation, not a secret seed or an anti-cheating control.
function number(seed: string) {
  let n = 0;
  for (const c of seed) n = (n * 31 + c.charCodeAt(0)) >>> 0;
  return n;
}
export function quarter(day: string) {
  const [y, m] = day.split("-").map(Number);
  return `${y}-${String(Math.floor((m! - 1) / 3) * 3 + 1).padStart(2, "0")}-01`;
}
export function monthlyReserve(day: string) {
  const start = quarter(day),
    selected = new Map<Difficulty, QuestionV42[]>();
  for (const d of ["easy", "medium", "hard", "expert"] as const) {
    const pool = bankV42
      .filter((q) => q.difficulty === d)
      .sort((a, b) => a.id.localeCompare(b.id));
    // Keep the licensed photo in the first monthly set. Other facts rotate by season.
    const photo = pool.find((q) => q.photo),
      rest = pool.filter((q) => q !== photo),
      shift = number(start + d) % rest.length;
    const rotated = [...rest.slice(shift), ...rest.slice(0, shift)];
    if (photo) rotated.unshift(photo);
    if (d === "hard") {
      const special = rotated.filter((q) => binaryFacts[q.id]),
        maps = rotated.filter((q) => q.mapPoint),
        normal = rotated.filter((q) => !binaryFacts[q.id] && !q.mapPoint);
      selected.set(d, [
        maps[0]!,
        normal[0]!,
        special[0]!,
        maps[1]!,
        normal[1]!,
        special[1]!,
        maps[2]!,
        normal[2]!,
        special[2]!,
      ]);
      continue;
    }
    if (d === "medium") {
      const special = rotated.filter((q) => landmarkFacts.includes(q.id)),
        normal = rotated.filter((q) => !landmarkFacts.includes(q.id));
      selected.set(d, [
        special[0]!,
        normal[0]!,
        special[1]!,
        normal[1]!,
        special[2]!,
        normal[2]!,
      ]);
      continue;
    }
    const count = difficultyMix.monthly.filter((v) => v === d).length * 3;
    if (pool.length <= count) throw Error("Reviewed pool too small: " + d);
    selected.set(d, rotated.slice(0, count));
  }
  return selected;
}
export function selectV42(day: string, kind: QuizKind): QuestionV42[] {
  if (!validDate(day)) throw Error("Valid Nepal day required");
  const reserved = monthlyReserve(day),
    offset = new Map<Difficulty, number>();
  const monthIndex = (Number(day.slice(5, 7)) - 1) % 3;
  const dayIndex = Math.floor(
    (Date.parse(day + "T00:00:00Z") - Date.parse(quarter(day) + "T00:00:00Z")) /
      86400000,
  );
  let fourChoiceIndex = 0;
  return difficultyMix[kind].map((difficulty) => {
    const used = offset.get(difficulty) ?? 0;
    offset.set(difficulty, used + 1);
    const per = difficultyMix[kind].filter((v) => v === difficulty).length;
    const pool =
      kind === "monthly"
        ? reserved.get(difficulty)!
        : bankV42.filter(
            (q) =>
              q.difficulty === difficulty &&
              !reserved.get(difficulty)!.some((r) => r.id === q.id),
          );
    const position =
      kind === "monthly"
        ? monthIndex * per + used
        : (dayIndex * per + used) % pool.length;
    const q = pool[position]!;
    if (kind === "monthly" && binaryFacts[q.id]) {
      const fact = binaryFacts[q.id]!,
        flip = number(day.slice(0, 7)) % 2 === 1;
      const options: [string, string] = flip
        ? ["False", "True"]
        : ["True", "False"];
      return {
        ...q,
        prompt: "True or false: " + fact.statement,
        options,
        answer: options.indexOf(fact.truth ? "True" : "False"),
        format: "true-false",
      };
    }
    // Balanced correct-position counts: 5 => 2/1/1/1, 10 => 3/3/2/2.
    const answer =
      (fourChoiceIndex++ + number(kind === "daily" ? day : day.slice(0, 7))) %
      4;
    const others = q.options.filter((_, index) => index !== q.answer);
    const rotate = number(day + q.id) % 3,
      options = [...others.slice(rotate), ...others.slice(0, rotate)];
    options.splice(answer, 0, q.options[q.answer]!);
    return {
      ...q,
      options: options as QuestionV42["options"],
      answer,
      format:
        kind === "monthly" && landmarkFacts.includes(q.id)
          ? "landmark"
          : q.format,
    };
  });
}
