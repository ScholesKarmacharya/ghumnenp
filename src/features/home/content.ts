import hero from "../../../public/images/home/langtang-sunset.webp";
import mustang from "../../../public/images/discovery/mustang.webp";
import pokhara from "../../../public/images/discovery/pokhara.webp";
import chitwan from "../../../public/images/discovery/chitwan.webp";
import rara from "../../../public/images/discovery/rara.webp";
import bandipur from "../../../public/images/discovery/bandipur.webp";
import overland from "../../../public/images/discovery/mustang.webp";
import annapurna from "../../../public/images/discovery/annapurna.webp";
import canoe from "../../../public/images/discovery/chitwan.webp";
import camping from "../../../public/images/discovery/rara.webp";
import heritage from "../../../public/images/discovery/kathmandu.webp";
import helicopter from "../../../public/images/discovery/everest.webp";
import dolpo from "../../../public/images/discovery/mustang.webp";
import monsoon from "../../../public/images/discovery/pokhara.webp";
import teahouse from "../../../public/images/discovery/langtang.webp";
import permits from "../../../public/images/discovery/annapurna.webp";
import type { JourneyDestination } from "./planning";

export const heroImage = hero;

// Editorial journey concepts with reviewed Wikimedia photographs. These are NOT
// database listings, reviewed agencies, quotes, or availability records.
export const destinations = [
  {
    name: "Mustang",
    region: "Ancient Kingdom of Lo",
    description:
      "Wind-carved ochre gorges, walled monastic citadels, and Tibetan Buddhist architecture beyond the Annapurna massif.",
    image: mustang,
    alt: "Ochre cliffs beside the Kali Gandaki riverbed in Upper Mustang, Nepal",
    wide: true,
  },
  {
    name: "Pokhara Valley",
    region: "Lakeside Sanctuary",
    description:
      "Quiet shorelines and the Annapurna skyline. Make space for a slower kind of mountain journey.",
    image: pokhara,
    alt: "Boats along the shore of Phewa Lake in Pokhara, Nepal",
    wide: true,
  },
  {
    name: "Chitwan",
    region: "Subtropical Lowlands",
    description:
      "Sal forests, river landscapes, and the living heritage of the lowlands.",
    image: chitwan,
    alt: "Sunset above the lowland landscape of Chitwan National Park, Nepal",
    wide: false,
  },
  {
    name: "Rara Lake",
    region: "Untamed West",
    description:
      "Alpine water, pine-covered hills, and wide-open space in Nepal’s west.",
    image: rara,
    alt: "Rara Lake and surrounding hills in Mugu, Nepal",
    wide: false,
  },
  {
    name: "Bandipur Ridge",
    region: "Living Heritage",
    description:
      "Newari trading streets, carved wooden balconies, and Himalayan panoramas.",
    image: bandipur,
    alt: "Mountain landscape seen from Bandipur, Nepal",
    wide: false,
  },
] as const;

export type JourneyPreview = {
  id: string;
  title: string;
  place: string;
  planningDestination: JourneyDestination;
  planningNote?: string;
  region: "mustang" | "annapurna" | "terai" | "west" | "heritage" | "everest";
  days: number;
  category: "trek" | "culture" | "wildlife" | "flight";
  style: string;
  description: string;
  interests: readonly string[];
  image: typeof hero;
  alt: string;
};

export const journeyPreviews: readonly JourneyPreview[] = [
  {
    id: "mustang",
    title: "Upper Mustang Overland 4×4 Expedition",
    place: "Upper Mustang",
    planningDestination: "mustang",
    region: "mustang",
    days: 10,
    category: "culture",
    style: "Overland exploration",
    description:
      "An illustrative journey through Kali Gandaki landscapes, heritage villages, and the walled city of Lo Manthang.",
    interests: ["Heritage villages", "Mountain landscapes"],
    image: overland,
    alt: "Ochre cliffs beside the Kali Gandaki riverbed in Upper Mustang, Nepal",
  },
  {
    id: "annapurna",
    title: "Annapurna Sanctuary & Poon Hill Dawn",
    place: "Annapurna Sanctuary",
    planningDestination: "annapurna",
    region: "annapurna",
    days: 12,
    category: "trek",
    style: "Mountain trekking",
    description:
      "An itinerary concept connecting forest trails, mountain villages, and the glacial landscapes of the Annapurnas.",
    interests: ["Walking trails", "Sunrise viewpoints"],
    image: annapurna,
    alt: "Annapurna peaks viewed from Poon Hill, Nepal",
  },
  {
    id: "chitwan",
    title: "Chitwan Wildlife & River Canoe Journey",
    place: "Chitwan National Park",
    planningDestination: "chitwan",
    region: "terai",
    days: 4,
    category: "wildlife",
    style: "Nature & culture",
    description:
      "Imagine quiet river mornings, forest exploration, and time to discover the culture of the lowlands.",
    interests: ["River landscapes", "Wildlife"],
    image: canoe,
    alt: "Sunset above the lowland landscape of Chitwan National Park, Nepal",
  },
  {
    id: "rara",
    title: "Rara Lake Wilderness Camping Trail",
    place: "Mugu, Karnali",
    planningDestination: "rara",
    region: "west",
    days: 8,
    category: "trek",
    style: "Wilderness walking",
    description:
      "A planning idea for Nepal’s west, with lakeside walks, pine forests, and expansive mountain views.",
    interests: ["Alpine lakes", "Camping"],
    image: camping,
    alt: "Rara Lake and surrounding hills in Mugu, Nepal",
  },
  {
    id: "heritage",
    title: "Sacred Valley & Newari Living Heritage",
    place: "Kathmandu & Bandipur",
    planningDestination: "bandipur",
    planningNote:
      "Start your brief with Bandipur if you haven’t chosen a destination. This journey idea also visits Kathmandu.",
    region: "heritage",
    days: 6,
    category: "culture",
    style: "Cultural discovery",
    description:
      "A sample route through carved timber courtyards, historic squares, and the hilltop streets of Bandipur.",
    interests: ["Architecture", "Village stays"],
    image: heritage,
    alt: "Temples and brick buildings around Patan, Nepal",
  },
  {
    id: "everest",
    title: "Everest by Air: A Himalayan Perspective",
    place: "Khumbu Region",
    planningDestination: "everest",
    region: "everest",
    days: 1,
    category: "flight",
    style: "Aerial inspiration",
    description:
      "An aerial itinerary concept for your planning brief. Operators, flights, conditions, and costs are not confirmed.",
    interests: ["Himalayan views", "Aerial journeys"],
    image: helicopter,
    alt: "Terraced hillsides near Namche Bazaar in Khumbu, Nepal",
  },
];

export const storyPreviews = [
  {
    title: "The Hidden Salt Routes of Upper Dolpo",
    category: "Expedition Longform",
    description:
      "A future field guide to the landscapes, communities, and old trading routes beyond the rain shadow of Dhaulagiri.",
    image: dolpo,
    alt: "Ochre cliffs beside the Kali Gandaki riverbed in Upper Mustang, Nepal",
  },
  {
    title: "Monsoon Magic: A Slower Side of Bandipur & Pokhara",
    category: "Seasonal Travel",
    description:
      "Emerald terraces, quiet village streets, and dramatic cloud-filled skies.",
    image: monsoon,
    alt: "Boats along the shore of Phewa Lake in Pokhara, Nepal",
  },
  {
    title: "A Beginner’s Guide to Teahouse Etiquette",
    category: "Culture & Community",
    description:
      "The shared spaces, everyday rituals, and hospitality of mountain lodges.",
    image: teahouse,
    alt: "Mountain landscape in Kyanjin Valley, Langtang, Nepal",
  },
  {
    title: "Planning Ahead: Permits & Trail Preparation",
    category: "Practical Planning",
    description:
      "A future resource for checking current requirements with official sources before you travel.",
    image: permits,
    alt: "Annapurna peaks viewed from Poon Hill, Nepal",
  },
] as const;
