export type QuizQuestion = {
  id: string;
  category: string;
  prompt: string;
  options: readonly [string, string, string, string];
  answer: number;
  explanation: string;
  source: string;
  photo?: string;
};
const nso =
  "https://censusnepal.cbs.gov.np/results/files/result-folder/Internal%20Migration%20in%20Nepal%20Report.pdf";
// Original factual questions/explanations; no source prose or photography copied.
// Reviewed 20 Dec 2026. Photo resolves the existing licensed Commons asset/credit.
export const questionSets: readonly (readonly QuizQuestion[])[] = [
  [
    {
      id: "provinces",
      category: "Geography",
      prompt: "How many provinces does Nepal have?",
      options: ["Seven", "Five", "Nine", "Four"],
      answer: 0,
      explanation: "Nepal's federal structure has seven provinces.",
      source: nso,
    },
    {
      id: "everest",
      category: "Mountains",
      prompt: "Which mountain is the world's highest peak?",
      options: ["Dhaulagiri", "Annapurna I", "Sagarmatha (Everest)", "Manaslu"],
      answer: 2,
      explanation:
        "Sagarmatha, also called Everest, is the world's highest peak.",
      source: "https://whc.unesco.org/en/list/120/",
    },
    {
      id: "rara",
      category: "Lakes",
      prompt: "Which is Nepal's largest lake?",
      options: ["Phewa", "Rara", "Begnas", "Tilicho"],
      answer: 1,
      explanation:
        "Rara is Nepal's largest lake. Lake area measurements can differ by source and season.",
      source: "https://ntb.gov.np/en/rara",
    },
    {
      id: "yomari",
      category: "Traditional food",
      prompt: "What is a yomari traditionally made with?",
      options: [
        "Rice flour with a sweet filling",
        "Potato and cheese",
        "Wheat noodles",
        "Roasted corn",
      ],
      answer: 0,
      explanation:
        "Yomari is a steamed Newar rice-flour dumpling, commonly filled with chaku or khuwa.",
      source: "https://ntb.gov.np/en/yomari-punhi",
    },
    {
      id: "phewa",
      category: "Photograph · destinations",
      prompt: "Phewa Lake is beside which city?",
      options: ["Janakpur", "Biratnagar", "Kathmandu", "Pokhara"],
      answer: 3,
      explanation:
        "Phewa Lake is a defining part of Pokhara's lakeside landscape.",
      source: "https://ntb.gov.np/pokhara",
      photo: "pokhara",
    },
  ],
  [
    {
      id: "districts",
      category: "Districts",
      prompt: "How many districts are in Nepal's current federal structure?",
      options: ["75", "77", "70", "80"],
      answer: 1,
      explanation:
        "Nepal has 77 districts after the divisions of Nawalparasi and Rukum.",
      source: nso,
    },
    {
      id: "lumbini",
      category: "Heritage",
      prompt:
        "Which UNESCO site is recognized as the birthplace of the Buddha?",
      options: ["Bandipur", "Patan", "Lumbini", "Ilam"],
      answer: 2,
      explanation:
        "Lumbini is the World Heritage site associated with the Buddha's birthplace.",
      source: "https://whc.unesco.org/en/list/666/",
    },
    {
      id: "chitwan",
      category: "National parks",
      prompt: "Which was Nepal's first national park?",
      options: ["Chitwan", "Rara", "Langtang", "Khaptad"],
      answer: 0,
      explanation:
        "Chitwan was established in 1973 as Nepal's first national park.",
      source: "https://whc.unesco.org/en/list/284/",
    },
    {
      id: "indra",
      category: "Festivals",
      prompt: "Indra Jatra is especially associated with which valley?",
      options: ["Dang", "Surkhet", "Arun", "Kathmandu"],
      answer: 3,
      explanation:
        "Indra Jatra is a major Newar festival of the Kathmandu Valley.",
      source: "https://ntb.gov.np/en/indra-jatra",
    },
    {
      id: "ilam",
      category: "Destinations",
      prompt: "Which eastern district is especially known for tea gardens?",
      options: ["Mustang", "Ilam", "Humla", "Bara"],
      answer: 1,
      explanation:
        "Ilam's hills are known for tea cultivation and tea gardens.",
      source: "https://ntb.gov.np/en/ilam",
    },
  ],
  [
    {
      id: "mugu",
      category: "Districts",
      prompt: "In which district is Rara Lake located?",
      options: ["Mugu", "Kaski", "Dolakha", "Jhapa"],
      answer: 0,
      explanation:
        "Rara Lake lies in Mugu district in Karnali. The national park also extends into Jumla.",
      source:
        "https://ntb.gov.np/en/reflections-of-heaven-exploring-nepals-most-serene-lake",
    },
    {
      id: "zones",
      category: "Heritage",
      prompt:
        "How many Monument Zones form the Kathmandu Valley World Heritage property?",
      options: ["Three", "Five", "Seven", "Ten"],
      answer: 2,
      explanation:
        "The World Heritage property comprises seven Monument Zones, including the three Durbar Squares.",
      source: "https://whc.unesco.org/en/list/121/",
    },
    {
      id: "janaki",
      category: "Culture",
      prompt: "Janaki Mandir in Janakpur is dedicated to whom?",
      options: ["Ganesh", "Sita", "Bhairav", "Hanuman"],
      answer: 1,
      explanation: "Janaki Mandir is dedicated to Sita, also known as Janaki.",
      source: "https://ntb.gov.np/en/janakpur",
    },
    {
      id: "fishtail",
      category: "Mountains",
      prompt: "Which mountain is also known as the Fish Tail?",
      options: ["Everest", "Dhaulagiri", "Kanchenjunga", "Machhapuchhre"],
      answer: 3,
      explanation:
        "Machhapuchhre's distinctive profile is widely called Fish Tail.",
      source: "https://ntb.gov.np/pokhara",
    },
    {
      id: "koshi",
      category: "Provinces",
      prompt: "Which province has fourteen districts?",
      options: ["Koshi", "Madhesh", "Karnali", "Gandaki"],
      answer: 0,
      explanation:
        "Koshi contains fourteen districts; Nepal's province sizes differ.",
      source: nso,
    },
  ],
];
export function dailySet(day: string) {
  return (
    Math.abs(Math.floor(Date.parse(`${day}T00:00:00Z`) / 86400000)) %
    questionSets.length
  );
}
