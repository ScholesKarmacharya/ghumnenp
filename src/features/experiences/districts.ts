// Factual directory, not geographic boundary artwork. Reviewed 20 Dec 2026.
// Counts/current province names: NSO Census 2021 Internal Migration report.
// Names/grouping cross-check: Constitution Schedule 4 / district directory.
export const districtSources = [
  [
    "National Statistics Office",
    "https://censusnepal.cbs.gov.np/results/files/result-folder/Internal%20Migration%20in%20Nepal%20Report.pdf",
  ],
  [
    "Ministry of Home Affairs directory",
    "https://www.moha.gov.np/en/office-directory",
  ],
  [
    "Province/district cross-check",
    "https://en.wikipedia.org/wiki/List_of_districts_of_Nepal",
  ],
] as const;
export const provinces = [
  {
    id: "koshi",
    name: "Koshi",
    ne: "कोशी",
    districts:
      "Bhojpur,Dhankuta,Ilam,Jhapa,Khotang,Morang,Okhaldhunga,Panchthar,Sankhuwasabha,Solukhumbu,Sunsari,Taplejung,Tehrathum,Udayapur",
  },
  {
    id: "madhesh",
    name: "Madhesh",
    ne: "मधेश",
    districts: "Bara,Dhanusha,Mahottari,Parsa,Rautahat,Saptari,Sarlahi,Siraha",
  },
  {
    id: "bagmati",
    name: "Bagmati",
    ne: "बागमती",
    districts:
      "Bhaktapur,Chitwan,Dhading,Dolakha,Kathmandu,Kavrepalanchok,Lalitpur,Makwanpur,Nuwakot,Ramechhap,Rasuwa,Sindhuli,Sindhupalchok",
  },
  {
    id: "gandaki",
    name: "Gandaki",
    ne: "गण्डकी",
    districts:
      "Baglung,Gorkha,Kaski,Lamjung,Manang,Mustang,Myagdi,Nawalpur,Parbat,Syangja,Tanahun",
  },
  {
    id: "lumbini",
    name: "Lumbini",
    ne: "लुम्बिनी",
    districts:
      "Arghakhanchi,Banke,Bardiya,Dang,Gulmi,Kapilvastu,Palpa,Parasi,Pyuthan,Rolpa,Rukum East,Rupandehi",
  },
  {
    id: "karnali",
    name: "Karnali",
    ne: "कर्णाली",
    districts:
      "Dailekh,Dolpa,Humla,Jajarkot,Jumla,Kalikot,Mugu,Rukum West,Salyan,Surkhet",
  },
  {
    id: "sudurpashchim",
    name: "Sudurpashchim",
    ne: "सुदूरपश्चिम",
    districts:
      "Achham,Baitadi,Bajhang,Bajura,Dadeldhura,Darchula,Doti,Kailali,Kanchanpur",
  },
] as const;
export type ProvinceId = (typeof provinces)[number]["id"];
// Only link guides actually implemented in V3. No invented district articles.
const guides: Record<string, string[]> = {
  Mustang: ["mustang"],
  Kaski: ["pokhara"],
  Chitwan: ["chitwan"],
  Mugu: ["rara"],
  Tanahun: ["bandipur"],
  Kathmandu: ["kathmandu"],
  Rupandehi: ["lumbini"],
  Ilam: ["ilam"],
  Dhanusha: ["janakpur"],
  Rasuwa: ["langtang"],
  Manang: ["annapurna"],
  Solukhumbu: ["everest"],
};
export type District = {
  id: string;
  name: string;
  province: ProvinceId;
  guides: string[];
  aliases: string;
};
export const districts: readonly District[] = provinces.flatMap((p) =>
  p.districts.split(",").map((name) => ({
    id: name.toLowerCase().replaceAll(" ", "-"),
    name,
    province: p.id,
    guides: guides[name] ?? [],
    aliases:
      name === "Nawalpur"
        ? "Nawalparasi East Bardaghat Susta East"
        : name === "Parasi"
          ? "Nawalparasi West Bardaghat Susta West"
          : name === "Rukum East"
            ? "Eastern Rukum"
            : name === "Rukum West"
              ? "Western Rukum"
              : "",
  })),
);
export function districtById(id: string) {
  return districts.find((d) => d.id === id);
}
