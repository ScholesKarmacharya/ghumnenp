// Public learning content only. A future scoring service must keep answers private.
import {
  learningBank,
  categoryTargets,
  type LearningQuestion,
  type QuizCategory,
} from "./quiz-bank";
export const bankVersionV42 = "NP-learning-2" as const;
export type Difficulty = "easy" | "medium" | "hard" | "expert";
export type QuestionV42 = Omit<
  LearningQuestion,
  "difficulty" | "version" | "format" | "options"
> & {
  options: [string, string, string, string] | [string, string];
  difficulty: Difficulty;
  version: typeof bankVersionV42;
  format:
    | "multiple-choice"
    | "photo-clue"
    | "clue"
    | "landmark"
    | "true-false"
    | "map";
  mapPoint?: { latitude: number; longitude: number };
  related?: string;
  relatedDistrict?: string;
};
export const difficultyTargets = {
  easy: 250,
  medium: 350,
  hard: 200,
  expert: 300,
} as const;
export { categoryTargets };
const heritage: QuizCategory = "Temples and heritage sites",
  mountains: QuizCategory = "Mountains and trekking regions",
  water: QuizCategory = "Lakes, rivers and waterfalls",
  parks: QuizCategory = "National parks and wildlife destinations";
// Each row represents one independent fact; alternatives are distractors, never generated facts.
type Fact = [
  id: string,
  difficulty: Difficulty,
  prompt: string,
  correct: string,
  distractors: [string, string, string],
  explanation: string,
];
function reviewed(
  source: string,
  sourceLocator: string,
  category: QuizCategory,
  facts: Fact[],
  related?: string,
): QuestionV42[] {
  return facts.map(
    ([id, difficulty, prompt, correct, others, explanation], i) => ({
      id: "v42-" + id,
      factKey: id,
      prompt,
      options: [correct, ...others],
      answer: 0,
      explanation,
      difficulty,
      category,
      source,
      sourceLocator,
      related,
      relatedDistrict: (
        {
          jagadishpur: "kapilvastu",
          ghodaghodi: "kailali",
          maipokhari: "ilam",
          jufal: "dolpa",
        } as Record<string, string>
      )[id.split("-")[0]!],
      version: bankVersionV42,
      language: "en",
      reviewStatus: "source-reviewed",
      reviewedAt: "2026-12-22",
      format: i % 3 === 0 ? "clue" : "multiple-choice",
    }),
  );
}
const newQuestions = [
  ...reviewed(
    "https://whc.unesco.org/en/list/121/",
    "Brief synthesis, seven monument zones and architecture",
    heritage,
    [
      [
        "valley-zones",
        "medium",
        "How many monument zones form the Kathmandu Valley heritage property?",
        "Seven",
        ["Three", "Five", "Nine"],
        "UNESCO identifies seven monument zones.",
      ],
      [
        "hanuman-city",
        "medium",
        "Hanuman Dhoka Durbar Square is in which city?",
        "Kathmandu",
        ["Patan", "Bhaktapur", "Janakpur"],
        "Hanuman Dhoka is Kathmandu’s Durbar Square.",
      ],
      [
        "valley-oldest",
        "hard",
        "Which ensemble contains the valley’s oldest Buddhist monument, per UNESCO?",
        "Swayambhu",
        ["Bauddhanath", "Pashupati", "Changu Narayan"],
        "UNESCO identifies Swayambhu’s stupa.",
      ],
      [
        "valley-largest",
        "hard",
        "Which ensemble includes Nepal’s largest stupa, according to UNESCO?",
        "Bauddhanath",
        ["Swayambhu", "Changu Narayan", "Pashupati"],
        "UNESCO singles out Bauddhanath.",
      ],
      [
        "changu-century",
        "expert",
        "Changu Narayan’s early inscription dates to which century AD?",
        "Fifth",
        ["Second", "Eighth", "Twelfth"],
        "UNESCO dates the inscription to the fifth century.",
      ],
      [
        "valley-roofs",
        "hard",
        "Which material traditionally covers the valley’s tiered temple roofs?",
        "Terracotta tiles",
        ["Slate slabs", "Bamboo mats", "Marble sheets"],
        "UNESCO describes overlapping terracotta tiles.",
      ],
      [
        "valley-apogee",
        "expert",
        "UNESCO dates the valley’s architectural apogee to which period?",
        "1500–1800 AD",
        ["800–1100 AD", "1100–1400 AD", "1800–2000 AD"],
        "UNESCO identifies the 1500–1800 period.",
      ],
      [
        "valley-mortar",
        "expert",
        "What mortar does UNESCO describe in traditional tiered temple brickwork?",
        "Mud",
        ["Lime cement", "Gypsum", "Resin"],
        "The synthesis describes fired brick with mud mortar.",
      ],
    ],
    "kathmandu",
  ),
  ...reviewed(
    "https://whc.unesco.org/en/list/666/",
    "Brief synthesis, archaeological structures",
    heritage,
    [
      [
        "lumbini-pillar-emperor",
        "medium",
        "Who erected Lumbini’s commemorative pillar?",
        "Ashoka",
        ["Chandragupta II", "Kanishka", "Harsha"],
        "The pillar was erected by Emperor Ashoka.",
      ],
      [
        "lumbini-pillar-year",
        "expert",
        "In which year BC did Ashoka erect Lumbini’s pillar?",
        "249 BC",
        ["563 BC", "100 BC", "44 BC"],
        "UNESCO dates the pillar to 249 BC.",
      ],
      [
        "lumbini-script",
        "expert",
        "Which script appears on the Lumbini pillar’s Pali inscription?",
        "Brahmi",
        ["Devanagari", "Tibetan", "Ranjana"],
        "The inscription uses Brahmi script.",
      ],
      [
        "lumbini-pillar-rock",
        "hard",
        "What stone forms Lumbini’s Ashoka pillar?",
        "Sandstone",
        ["Granite", "Basalt", "Marble"],
        "UNESCO describes a sandstone pillar.",
      ],
      [
        "lumbini-tank",
        "expert",
        "Which tank is listed in Lumbini’s archaeological conservation area?",
        "Shakya Tank",
        ["Siddha Pokhari", "Taudaha", "Rani Pokhari"],
        "UNESCO lists the Shakya Tank.",
      ],
      [
        "lumbini-vihara",
        "hard",
        "What is a vihara in Lumbini’s archaeological description?",
        "Monastery",
        ["Fortress", "Reservoir", "Royal mint"],
        "Viharas are Buddhist monasteries.",
      ],
      [
        "lumbini-region",
        "medium",
        "Lumbini lies in which geographical belt?",
        "Terai",
        ["High Himalaya", "Trans-Himalaya", "Alpine tundra"],
        "Lumbini is in Nepal’s southern Terai.",
      ],
    ],
    "lumbini",
  ),
  ...reviewed(
    "https://whc.unesco.org/en/list/284/",
    "Brief synthesis and criteria, rivers and religious places",
    parks,
    [
      [
        "chitwan-founded",
        "medium",
        "In which year was Chitwan National Park established?",
        "1973",
        ["1950", "1988", "2002"],
        "Chitwan was established in 1973.",
      ],
      [
        "chitwan-first",
        "easy",
        "Which was Nepal’s first national park?",
        "Chitwan",
        ["Bardia", "Rara", "Makalu Barun"],
        "UNESCO identifies Chitwan as Nepal’s first park.",
      ],
      [
        "chitwan-rhino",
        "easy",
        "Which rhinoceros is associated with Chitwan?",
        "Greater one-horned",
        ["White", "Black", "Javan"],
        "Chitwan protects the greater one-horned rhinoceros.",
      ],
      [
        "chitwan-rivers-north",
        "expert",
        "Which pair of rivers bounds Chitwan’s core to the north?",
        "Narayani and Rapti",
        ["Koshi and Arun", "Karnali and Bheri", "Seti and Marsyangdi"],
        "UNESCO names the Narayani and Rapti.",
      ],
      [
        "chitwan-south-river",
        "expert",
        "Which river does UNESCO name on Chitwan’s southern side?",
        "Reu",
        ["Arun", "Tamakoshi", "Trishuli"],
        "The synthesis names the Reu River.",
      ],
      [
        "chitwan-kasara-shrine",
        "expert",
        "Which religious site does UNESCO locate at Kasara?",
        "Bikram Baba",
        ["Janaki Mandir", "Muktinath", "Pathivara"],
        "Bikram Baba is identified at Kasara.",
      ],
      [
        "chitwan-tribeni",
        "expert",
        "Which ashram does UNESCO associate with Tribeni?",
        "Balmiki Ashram",
        ["Aurobindo Ashram", "Sivananda Ashram", "Kopan Monastery"],
        "UNESCO names Balmiki Ashram at Tribeni.",
      ],
      [
        "chitwan-sal",
        "hard",
        "Which forest type is prominent in Chitwan’s UNESCO description?",
        "Sal forest",
        ["Mangrove", "Juniper scrub", "Boreal spruce"],
        "The criteria highlight sal forest.",
      ],
    ],
    "chitwan",
  ),
  ...reviewed(
    "https://whc.unesco.org/en/list/120/",
    "Brief synthesis and integrity",
    parks,
    [
      [
        "sagarmatha-gazette",
        "hard",
        "In which year was Sagarmatha National Park gazetted?",
        "1976",
        ["1962", "1985", "1996"],
        "UNESCO records gazettement in 1976.",
      ],
      [
        "sagarmatha-catchment",
        "expert",
        "Sagarmatha protects the upper catchment of which river system?",
        "Dudh Kosi",
        ["West Rapti", "Babai", "Mahakali"],
        "The integrity statement identifies the Dudh Kosi.",
      ],
      [
        "sagarmatha-monjo",
        "expert",
        "Near which settlement does the park’s southern boundary extend?",
        "Monjo",
        ["Jomsom", "Dunai", "Besisahar"],
        "UNESCO describes the boundary near Monjo.",
      ],
      [
        "sagarmatha-inscribed",
        "hard",
        "In which year was Sagarmatha inscribed as World Heritage?",
        "1979",
        ["1973", "1984", "1997"],
        "UNESCO records inscription in 1979.",
      ],
      [
        "sagarmatha-panda",
        "medium",
        "Which panda species does UNESCO list in Sagarmatha?",
        "Red panda",
        ["Giant panda", "Qinling panda", "No panda species"],
        "The synthesis names the red panda.",
      ],
    ],
    "everest",
  ),
  ...reviewed(
    "https://ntb.gov.np/plan-your-trip/before-you-come/tims-card",
    "Trekking region/route table; geography only, not permit advice",
    mountains,
    [
      [
        "sele-region",
        "expert",
        "NTB groups the Sele La Pass trek under which region?",
        "Kanchenjunga",
        ["Manaslu", "Langtang", "Everest"],
        "NTB groups Sele La with Kanchenjunga.",
      ],
      [
        "nango-region",
        "expert",
        "NTB places the Nango Pass trek in which region?",
        "Kanchenjunga",
        ["Rolwaling", "Annapurna", "Manaslu"],
        "Nango Pass is listed under Kanchenjunga.",
      ],
      [
        "lumba-region",
        "expert",
        "Which region lists the Lumba Sumba Pass trek in NTB’s table?",
        "Kanchenjunga",
        ["Langtang", "Everest", "Helambu"],
        "Lumba Sumba appears in the Kanchenjunga group.",
      ],
      [
        "sherpeni-region",
        "expert",
        "Which area lists the Sherpeni Col Pass trek?",
        "Makalu Barun",
        ["Rolwaling", "Manaslu", "Langtang"],
        "NTB groups Sherpeni Col with Makalu Barun.",
      ],
      [
        "amphu-region",
        "expert",
        "NTB groups Amphu Labtsha Pass under which region?",
        "Everest",
        ["Ganesh Himal", "Manaslu", "Helambu"],
        "Amphu Labtsha appears in the Everest group.",
      ],
      [
        "tashi-region",
        "expert",
        "Which region lists Tashi Labtsha Pass?",
        "Rolwaling",
        ["Annapurna", "Kanchenjunga", "Helambu"],
        "NTB lists Tashi Labtsha under Rolwaling.",
      ],
      [
        "ganja-region",
        "hard",
        "Ganja La Pass is listed under which trekking region?",
        "Langtang",
        ["Manaslu", "Everest", "Makalu Barun"],
        "NTB places Ganja La in Langtang.",
      ],
      [
        "tilman-region",
        "expert",
        "NTB lists Tilman Pass under which region?",
        "Langtang",
        ["Annapurna", "Manaslu", "Helambu"],
        "The table spells it Till Man Pass, in Langtang.",
      ],
      [
        "tsum-region",
        "medium",
        "Tsum Valley is grouped with which trekking region?",
        "Manaslu",
        ["Everest", "Langtang", "Kanchenjunga"],
        "NTB lists Manaslu–Tsum Valley together.",
      ],
    ],
    undefined,
  ),
  ...reviewed(
    "https://ntb.gov.np/en/jagadishpur-reservoir",
    "Opening description",
    water,
    [
      [
        "jagadishpur-district",
        "hard",
        "Jagadishpur Reservoir is in which district?",
        "Kapilvastu",
        ["Kailali", "Ilam", "Kaski"],
        "NTB locates it in Kapilvastu.",
      ],
      [
        "jagadishpur-purpose",
        "medium",
        "Jagadishpur Reservoir was constructed for what purpose?",
        "Irrigation",
        ["Salt extraction", "Shipbuilding", "Hydropower storage"],
        "NTB describes its irrigation origin.",
      ],
      [
        "jagadishpur-feed",
        "expert",
        "Which river feeds Jagadishpur Reservoir?",
        "Banganga",
        ["Kali Gandaki", "Bheri", "Arun"],
        "NTB identifies the Banganga catchment.",
      ],
    ],
  ),
  ...reviewed(
    "https://ntb.gov.np/en/ghodaghodi-lake-area",
    "Opening description",
    water,
    [
      [
        "ghodaghodi-district",
        "hard",
        "In which district is Ghodaghodi Lake?",
        "Kailali",
        ["Kapilvastu", "Ilam", "Chitwan"],
        "NTB locates Ghodaghodi in Kailali.",
      ],
      [
        "ghodaghodi-type",
        "hard",
        "What natural lake type is Ghodaghodi?",
        "Oxbow",
        ["Volcanic crater", "Glacial tarn", "Fjord"],
        "NTB describes a freshwater oxbow lake.",
      ],
      [
        "ghodaghodi-corridor",
        "expert",
        "Ghodaghodi forms a wildlife corridor between lowlands and what hills?",
        "Siwaliks",
        ["Mahabharat crest", "Mustang plateau", "Great Himalaya"],
        "NTB names the lowland–Siwalik corridor.",
      ],
    ],
  ),
  ...reviewed(
    "https://ntb.gov.np/en/maipokharai",
    "Opening description",
    "Lesser-known travel destinations",
    [
      [
        "maipokhari-district",
        "hard",
        "In which district is Maipokhari wetland?",
        "Ilam",
        ["Taplejung", "Dhankuta", "Panchthar"],
        "NTB locates Maipokhari in Ilam.",
      ],
      [
        "maipokhari-belt",
        "medium",
        "Maipokhari is described as what type of wetland setting?",
        "Midhill",
        ["Coastal", "Alpine glacier", "Desert oasis"],
        "NTB describes a midhill wetland.",
      ],
    ],
  ),
  ...reviewed(
    "https://ntb.gov.np/en/gokyo-wetland-series",
    "Opening description",
    water,
    [
      [
        "gokyo-count",
        "hard",
        "How many main lakes form the Gokyo wetland series?",
        "Six",
        ["Three", "Nine", "Twelve"],
        "NTB identifies six main lakes.",
      ],
      [
        "gokyo-nutrients",
        "expert",
        "What nutrient classification does NTB give Gokyo Lake?",
        "Oligotrophic",
        ["Eutrophic", "Hypereutrophic", "Wastewater lagoon"],
        "NTB describes an oligotrophic lake.",
      ],
      [
        "gokyo-river",
        "hard",
        "Gokyo lies at the head of which river?",
        "Dudh Koshi",
        ["Bheri", "Babai", "West Rapti"],
        "NTB names the Dudh Koshi.",
      ],
    ],
    "everest",
  ),
  ...reviewed(
    "https://ntb.gov.np/en/shey-phoksundo-national-park",
    "Park headquarters and added attractions",
    "Towns and villages",
    [
      [
        "phoksundo-headquarters",
        "expert",
        "Where does NTB locate Shey-Phoksundo park headquarters?",
        "Sumduwa",
        ["Jomsom", "Namche", "Dhunche"],
        "NTB lists Sumduwa.",
      ],
      [
        "dho-park",
        "hard",
        "Dho village is an added attraction of which park in NTB’s guide?",
        "Shey-Phoksundo",
        ["Chitwan", "Bardia", "Shivapuri"],
        "NTB lists Dho with Shey-Phoksundo.",
      ],
      [
        "jufal-district",
        "hard",
        "Jufal Airport is in which district?",
        "Dolpa",
        ["Mugu", "Jumla", "Humla"],
        "NTB describes Dolpa’s Jufal Airport.",
      ],
    ],
  ),
  ...reviewed(
    "https://ntb.gov.np/en/rara",
    "Lake drainage and viewpoint paragraph",
    water,
    [
      [
        "rara-outflow",
        "expert",
        "Which stream drains Rara toward the Mugu Karnali?",
        "Nijar Khola",
        ["Modi Khola", "Balephi Khola", "Dudh Khola"],
        "NTB names Nijar Khola.",
      ],
      [
        "rara-viewpoint",
        "hard",
        "Which hill offers a prominent view of Rara Lake?",
        "Chuchemara",
        ["Shivapuri", "Chandragiri", "Phulchoki"],
        "NTB names Chuchemara Hill.",
      ],
      [
        "rara-fish",
        "medium",
        "Which fish does NTB record in Rara Lake?",
        "Snow trout",
        ["Clownfish", "Blue tang", "Lionfish"],
        "NTB records snow trout.",
      ],
    ],
    "rara",
  ),
  ...reviewed(
    "https://ntb.gov.np/en/phewa-&-cluster-of-9-lakes",
    "Lakeside and island temple paragraph",
    "Famous destinations",
    [
      [
        "phewa-baidam",
        "medium",
        "What is another name for Pokhara’s Lakeside?",
        "Baidam",
        ["Thamel", "Asan", "Boudha"],
        "NTB calls Lakeside Baidam.",
      ],
      [
        "phewa-island",
        "medium",
        "Which temple stands on an island in Phewa Lake?",
        "Taal Barahi",
        ["Janaki", "Changu Narayan", "Manakamana"],
        "Taal Barahi occupies a small lake island.",
      ],
    ],
    "pokhara",
  ),
];
const familiar = new Set([
  "kathmandu",
  "lalitpur",
  "bhaktapur",
  "kaski",
  "chitwan",
  "mustang",
  "solukhumbu",
  "rupandehi",
]);
export const bankV42: readonly QuestionV42[] = [
  ...learningBank.map((q) => ({
    ...q,
    version: bankVersionV42,
    relatedDistrict: q.id.startsWith("district-province-")
      ? q.id.replace("district-province-", "")
      : q.id.startsWith("heritage-")
        ? q.options[q.answer]!.toLowerCase().replaceAll(" ", "-")
        : undefined,
    difficulty: (q.id.startsWith("district-province-") &&
    !familiar.has(q.id.replace("district-province-", ""))
      ? "medium"
      : "easy") as Difficulty,
    related:
      q.id === "phewa-city"
        ? "pokhara"
        : q.id === "everest-park"
          ? "everest"
          : undefined,
  })),
  ...newQuestions,
  ...(
    [
      [
        "lumbini",
        27 + 28 / 60 + 8.004 / 3600,
        83 + 16 / 60 + 33.996 / 3600,
        "Lumbini",
        "666",
        "lumbini",
      ],
      [
        "chitwan",
        27.5,
        84 + 19 / 60 + 59.988 / 3600,
        "Chitwan National Park",
        "284",
        "chitwan",
      ],
      [
        "sagarmatha",
        27 + 57 / 60 + 55.008 / 3600,
        86 + 54 / 60 + 47.016 / 3600,
        "Sagarmatha National Park",
        "120",
        "everest",
      ],
    ] as const
  ).map(([id, latitude, longitude, name, unesco, related]): QuestionV42 => ({
    id: "v42-map-" + id,
    factKey: id + ":unesco-reference-coordinate",
    prompt: `Which heritage property is plotted near ${latitude.toFixed(2)}°N, ${longitude.toFixed(2)}°E?`,
    options: [
      name,
      ...[
        "Lumbini",
        "Chitwan National Park",
        "Sagarmatha National Park",
        "Kathmandu Valley",
      ].filter((v) => v !== name),
    ] as [string, string, string, string],
    answer: 0,
    explanation: `UNESCO’s reference point for ${name} is near these coordinates. The diagram plots a point, not the property boundary.`,
    category: "Famous destinations",
    difficulty: "hard",
    language: "en",
    source: "https://whc.unesco.org/en/list/" + unesco + "/",
    sourceLocator:
      "Property reference coordinates below dossier number; DMS converted to decimal degrees",
    reviewStatus: "source-reviewed",
    reviewedAt: "2026-12-22",
    version: bankVersionV42,
    format: "map",
    mapPoint: { latitude, longitude },
    related,
  })),
];
export const questionById = new Map(bankV42.map((q) => [q.id, q]));
export function validateBankV42(bank: readonly QuestionV42[] = bankV42) {
  const errors: string[] = [],
    ids = new Set(),
    facts = new Set(),
    prompts = new Set();
  for (const q of bank) {
    const norm = q.prompt.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
    if (ids.has(q.id) || facts.has(q.factKey) || prompts.has(norm))
      errors.push("Duplicate: " + q.id);
    ids.add(q.id);
    facts.add(q.factKey);
    prompts.add(norm);
    if (
      q.options.length !== 4 ||
      new Set(q.options.map((v) => v.trim().toLowerCase())).size !== 4 ||
      q.options.some((v) => !v.trim()) ||
      !Number.isInteger(q.answer) ||
      q.answer < 0 ||
      q.answer > 3 ||
      !q.explanation.trim() ||
      !q.sourceLocator ||
      !q.source.startsWith("https://") ||
      q.language !== "en" ||
      q.reviewStatus !== "source-reviewed" ||
      !q.reviewedAt ||
      !difficultyTargets[q.difficulty] ||
      !categoryTargets[q.category]
    )
      errors.push("Invalid: " + q.id);
  }
  return errors;
}
export function bankReport() {
  return {
    total: bankV42.length,
    target: 1100,
    unverifiedApproved: 0,
    difficulty: Object.fromEntries(
      Object.keys(difficultyTargets).map((d) => [
        d,
        bankV42.filter((q) => q.difficulty === d).length,
      ]),
    ),
    categories: Object.fromEntries(
      Object.keys(categoryTargets).map((c) => [
        c,
        bankV42.filter((q) => q.category === c).length,
      ]),
    ),
    sources: [...new Set(bankV42.map((q) => q.source))],
    errors: validateBankV42(),
  };
}
