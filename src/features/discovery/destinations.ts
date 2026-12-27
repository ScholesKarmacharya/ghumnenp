// Editorial discovery, never inventory, quotations or current travel advice.
export type Destination = {
  slug: string;
  query: string;
  name: string;
  nepali: string;
  region: string;
  summary: string;
  interests: string[];
  attractions: string[];
  seasons: string[];
  duration: string;
  transport: string;
  outline: string[];
  source: string;
};
export const destinations: readonly Destination[] = [
  {
    slug: "mustang",
    query: "mustang",
    name: "Mustang",
    nepali: "मुस्ताङ",
    region: "Gandaki",
    summary:
      "Ochre valleys, stone villages and Buddhist heritage north of the Annapurnas.",
    interests: ["heritage", "monasteries", "trekking"],
    attractions: ["Lo Manthang", "Kali Gandaki valley", "Muktinath"],
    seasons: ["Spring", "Autumn", "Summer"],
    duration: "Allow a week or more, depending on your route.",
    transport:
      "Plan your approach through Pokhara and Jomsom. Road and air services need separate confirmation.",
    outline: [
      "Arrive and discuss your route and altitude plan.",
      "Explore villages and cultural sites at a comfortable pace.",
      "Keep contingency days before the return journey.",
    ],
    source: "https://ntb.gov.np/lo-manthang-monastery--mustang",
  },
  {
    slug: "pokhara",
    query: "pokhara",
    name: "Pokhara",
    nepali: "पोखरा",
    region: "Gandaki",
    summary:
      "Lakeside walks, quiet viewpoints and a gateway to the Annapurna foothills.",
    interests: ["wellness", "rivers", "heritage"],
    attractions: ["Phewa Lake", "Begnas Lake", "World Peace Pagoda"],
    seasons: ["Spring", "Autumn", "Winter"],
    duration: "A suggested 2–4 days, with more time for nearby walks.",
    transport:
      "Road and air connections from Kathmandu are options; confirm services for your dates.",
    outline: [
      "Settle in and walk beside Phewa Lake.",
      "Choose a lake or viewpoint excursion.",
      "Leave time for the old bazaar and a relaxed departure.",
    ],
    source: "https://ntb.gov.np/pokhara",
  },
  {
    slug: "chitwan",
    query: "chitwan",
    name: "Chitwan",
    nepali: "चितवन",
    region: "Bagmati",
    summary:
      "River landscapes, forest habitats and the culture of Nepal’s southern plains.",
    interests: ["wildlife", "heritage", "rivers"],
    attractions: [
      "Chitwan National Park",
      "Sauraha",
      "Tharu cultural experiences",
    ],
    seasons: ["Autumn", "Winter", "Spring"],
    duration: "A suggested 2–4 days, shaped around the activities you choose.",
    transport:
      "Consider road access via Sauraha or Meghauli, or an air connection to Bharatpur. Arrange onward transport separately.",
    outline: [
      "Arrive and choose activities with an appropriate local operator.",
      "Explore the river landscape and local culture.",
      "Allow time for a final nature walk and your onward journey.",
    ],
    source: "https://ntb.gov.np/chitwan",
  },
  {
    slug: "rara",
    query: "rara",
    name: "Rara Lake",
    nepali: "रारा ताल",
    region: "Karnali",
    summary: "A blue alpine lake framed by forest and wide western skies.",
    interests: ["trekking", "wellness"],
    attractions: ["Rara Lake", "Rara National Park", "Lakeside forest walks"],
    seasons: ["Spring", "Autumn"],
    duration: "Allow a week or more including travel and contingency time.",
    transport:
      "Approaches through western Nepal can combine road, flight and walking stages. Confirm the complete route locally.",
    outline: [
      "Reach the region with a contingency day.",
      "Spend unhurried time walking by the lake.",
      "Return with flexibility for changing transport conditions.",
    ],
    source:
      "https://ntb.gov.np/en/reflections-of-heaven-exploring-nepals-most-serene-lake",
  },
  {
    slug: "bandipur",
    query: "bandipur",
    name: "Bandipur",
    nepali: "बन्दीपुर",
    region: "Gandaki",
    summary:
      "A hilltop trading town of Newar architecture, courtyards and mountain views.",
    interests: ["heritage", "wellness"],
    attractions: ["Old bazaar", "Tundikhel", "Thani Mai viewpoint"],
    seasons: ["Spring", "Autumn", "Winter"],
    duration: "A suggested 1–3 days for a slower hill-town stay.",
    transport:
      "Road approaches connect from the Kathmandu–Pokhara corridor. Confirm your transfer to the hilltop town.",
    outline: [
      "Explore the bazaar on foot.",
      "Choose a viewpoint walk and time in local courtyards.",
      "Continue onward after a relaxed morning.",
    ],
    source: "https://ntb.gov.np/en/bandipur",
  },
  {
    slug: "annapurna",
    query: "annapurna",
    name: "Annapurna",
    nepali: "अन्नपूर्ण",
    region: "Gandaki",
    summary:
      "Forest paths, mountain villages and a choice of Himalayan walking routes.",
    interests: ["trekking", "heritage"],
    attractions: ["Annapurna Sanctuary", "Gurung villages", "Poon Hill region"],
    seasons: ["Spring", "Autumn"],
    duration:
      "From several days to several weeks; choose a specific route first.",
    transport:
      "Many approaches start through Pokhara. Trail access and transfers depend on your chosen route.",
    outline: [
      "Choose a route and discuss altitude, fitness and rest days.",
      "Walk at a suitable pace with time in mountain villages.",
      "Allow a buffer before onward transport.",
    ],
    source: "https://ntb.gov.np/things-to-do/trekking",
  },
  {
    slug: "everest-khumbu",
    query: "everest",
    name: "Everest & Khumbu",
    nepali: "सगरमाथा र खुम्बु",
    region: "Koshi",
    summary: "Sherpa settlements, monasteries and high Himalayan landscapes.",
    interests: ["trekking", "monasteries"],
    attractions: ["Namche Bazaar", "Tengboche", "Khumbu valley"],
    seasons: ["Spring", "Autumn"],
    duration: "Plan by route, with acclimatization and contingency days.",
    transport:
      "Air and overland approaches require careful planning. Confirm current access and build flexibility into the itinerary.",
    outline: [
      "Agree on a route and acclimatization plan.",
      "Explore settlements and mountain trails with adequate rest.",
      "Retain contingency time for your return.",
    ],
    source: "https://ntb.gov.np/things-to-do/trekking",
  },
  {
    slug: "kathmandu",
    query: "kathmandu",
    name: "Kathmandu Valley",
    nepali: "काठमाडौं उपत्यका",
    region: "Bagmati",
    summary:
      "Living courtyards, sacred sites and the craft traditions of three historic cities.",
    interests: ["heritage", "monasteries"],
    attractions: [
      "Kathmandu Durbar Square",
      "Patan",
      "Bhaktapur",
      "Boudhanath",
    ],
    seasons: ["Spring", "Autumn", "Winter"],
    duration: "A suggested 3–5 days to explore several parts of the valley.",
    transport:
      "Kathmandu is an arrival hub. Plan local transfers around traffic and the sites you choose.",
    outline: [
      "Explore a historic square and its surrounding streets.",
      "Choose another valley city for a full day.",
      "Make time for a stupa, local crafts and a slower final morning.",
    ],
    source: "https://ntb.gov.np/en/bagmati-province",
  },
  {
    slug: "lumbini",
    query: "lumbini",
    name: "Lumbini",
    nepali: "लुम्बिनी",
    region: "Lumbini",
    summary:
      "Sacred gardens, Buddhist heritage and space for reflection on the plains.",
    interests: ["monasteries", "heritage", "wellness"],
    attractions: ["Maya Devi Temple", "Ashoka Pillar", "Monastic zone"],
    seasons: ["Autumn", "Winter", "Spring"],
    duration: "A suggested 1–3 days for the gardens and monastic areas.",
    transport:
      "Plan an approach via Bhairahawa and arrange local transport for the wider site.",
    outline: [
      "Begin with the sacred garden.",
      "Explore selected monasteries at an unhurried pace.",
      "Leave space for reflection before your return.",
    ],
    source: "https://trade.ntb.gov.np/tourist-destination/lumbini/",
  },
  {
    slug: "ilam",
    query: "ilam",
    name: "Ilam",
    nepali: "इलाम",
    region: "Koshi",
    summary:
      "Tea-covered hills, misty mornings and a quieter side of eastern Nepal.",
    interests: ["wellness", "heritage"],
    attractions: ["Kanyam", "Antu", "Mai Pokhari"],
    seasons: ["Spring", "Autumn", "Winter"],
    duration: "A suggested 3–5 days, plus time to reach eastern Nepal.",
    transport:
      "Road travel connects the hill towns. Confirm onward transfers if arriving through the eastern lowlands.",
    outline: [
      "Arrive and explore the tea landscapes.",
      "Choose a hill viewpoint or a wetland visit.",
      "Spend a slower morning in a local town before returning.",
    ],
    source: "https://ntb.gov.np/en/ilam",
  },
  {
    slug: "janakpur",
    query: "janakpur",
    name: "Janakpur",
    nepali: "जनकपुर",
    region: "Madhesh",
    summary:
      "Mithila art, sacred ponds and the vibrant architecture of Janaki Mandir.",
    interests: ["heritage", "monasteries"],
    attractions: ["Janaki Mandir", "Sacred ponds", "Mithila art"],
    seasons: ["Autumn", "Winter", "Spring"],
    duration: "A suggested 1–3 days to explore the city’s cultural sites.",
    transport:
      "Road and air connections are options. Confirm current services and local transfers separately.",
    outline: [
      "Explore Janaki Mandir and the surrounding streets.",
      "Discover ponds and Mithila art.",
      "Allow time for a final temple visit before departure.",
    ],
    source: "https://ntb.gov.np/en/janakpur",
  },
  {
    slug: "langtang",
    query: "langtang",
    name: "Langtang",
    nepali: "लाङटाङ",
    region: "Bagmati",
    summary:
      "Tamang villages, forest trails and an alpine valley north of Kathmandu.",
    interests: ["trekking", "monasteries", "heritage"],
    attractions: ["Langtang Valley", "Kyanjin Gompa", "Langtang National Park"],
    seasons: ["Spring", "Autumn"],
    duration: "Allow a week or more, with a route-specific altitude plan.",
    transport:
      "Many valley treks approach by road through Syabrubesi; confirm access and trail conditions before travel.",
    outline: [
      "Reach the trailhead and review your route.",
      "Walk through villages into the valley with adequate rest.",
      "Return with contingency time before onward travel.",
    ],
    source:
      "https://ntb.gov.np/en/top-trekking-destination-in-nepal-for-the-ultimate-himalayan-experience",
  },
];
export const categories = [
  [
    "weekend",
    "Weekend Getaways",
    "Short breaks, closer to home",
    "maxDays",
    "2",
  ],
  [
    "budget",
    "Budget Trips",
    "Choose a total group budget",
    "maxBudget",
    "15000",
  ],
  ["family", "Family Trips", "Plan at your family’s pace", "", ""],
  ["couple", "Couple Getaways", "Time away together", "travelers", "2"],
  ["trekking", "Trekking", "Explore walking routes", "type", "trek"],
  ["adventure", "Adventure", "River and mountain ideas", "interests", "rivers"],
  ["wildlife", "Wildlife", "Forest and lowland landscapes", "type", "wildlife"],
  [
    "religious",
    "Religious Tours",
    "Sacred sites and reflection",
    "interests",
    "monasteries",
  ],
  [
    "cultural",
    "Cultural Experiences",
    "Living heritage and craft",
    "interests",
    "heritage",
  ],
  ["road", "Road Trips", "Journeys overland", "type", "overland"],
  ["luxury", "Luxury Travel", "Make comfort part of your brief", "", ""],
  [
    "nature",
    "Nature & Relaxation",
    "A little room to slow down",
    "interests",
    "wellness",
  ],
] as const;
export const seasonNotes = {
  Spring: "Flowers and varied landscapes. Conditions depend on elevation.",
  Summer:
    "Monsoon planning needs flexibility. Rain-shadow regions still require current local advice.",
  Autumn:
    "A starting point for mountain and cultural journeys; confirm local conditions.",
  Winter: "Consider lower-elevation ideas; high routes need specific planning.",
} as const;

const aliases: Record<string, string> = {
  mustang: "mustang",
  mustan: "mustang",
  mustung: "mustang",
  "upper mustang": "mustang",
  pokhra: "pokhara",
  pokhara: "pokhara",
  "phewa lake": "pokhara",
  "fewa lake": "pokhara",
  chitwan: "chitwan",
  sauraha: "chitwan",
  "rara lake": "rara",
  rara: "rara",
  mugu: "rara",
  bandipur: "bandipur",
  annapurna: "annapurna",
  everest: "everest",
  khumbu: "everest",
  kathmandu: "kathmandu",
  katmandu: "kathmandu",
  "kathmandu valley": "kathmandu",
  lumbini: "lumbini",
  ilam: "ilam",
  janakpur: "janakpur",
  langtang: "langtang",
};
for (const d of destinations) aliases[d.nepali] = d.query;
export function discoveryDestination(value: string) {
  const key = value.trim().toLocaleLowerCase("en");
  return Object.hasOwn(aliases, key) ? aliases[key]! : value;
}
export function destinationSuggestions(value: string) {
  const key = value.trim().toLocaleLowerCase("en");
  const canonical = discoveryDestination(value);
  return destinations
    .filter(
      (d) =>
        !key ||
        d.query === canonical ||
        `${d.name} ${d.nepali} ${d.attractions.join(" ")}`
          .toLocaleLowerCase("en")
          .includes(key),
    )
    .slice(0, 6);
}
