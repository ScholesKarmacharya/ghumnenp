import { z } from "zod";
import { nepalToday, validDate } from "@/features/search/query";
import { districtById, districts } from "./districts";
export const districtId = z
  .string()
  .refine((id) => !!districtById(id), "Choose a listed district.");
export const localId = z.string().uuid();
const clean = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .refine(
      (s) => !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(s),
      "Remove control characters.",
    );
export const memorySchema = z
  .object({
    id: localId,
    district: districtId,
    destination: clean(100).min(1),
    date: z
      .string()
      .refine(
        (d) => validDate(d) && d >= "1900-01-01" && d <= nepalToday(),
        "Choose a valid past or present visit date.",
      ),
    title: clean(100).min(1),
    notes: clean(1500),
  })
  .strict();
export type TravelMemory = z.infer<typeof memorySchema>;
export const passportSchema = z
  .object({
    version: z.literal(1),
    visits: z.array(districtId).max(77),
    wishlist: z.array(districtId).max(77),
    memories: z.array(memorySchema).max(100),
  })
  .strict()
  .refine(
    (p) => new Set(p.memories.map((m) => m.id)).size === p.memories.length,
    "Duplicate memory identifiers.",
  );
export type PassportRecords = z.infer<typeof passportSchema>;
export const emptyPassport: PassportRecords = {
  version: 1,
  visits: [],
  wishlist: [],
  memories: [],
};
export function passportProgress(p: PassportRecords) {
  const visited = [
    ...new Set([...p.visits, ...p.memories.map((m) => m.district)]),
  ];
  const exploredProvinces = new Set(
    visited.map((id) => districtById(id)!.province),
  );
  return {
    visited,
    districts: visited.length,
    provinces: exploredProvinces.size,
    journeys: p.memories.length,
  };
}
export function achievements(p: PassportRecords) {
  const s = passportProgress(p);
  return [
    ...([1, 5, 10, 25, 50, 77] as const).map((n) => ({
      id: `districts-${n}`,
      name:
        n === 1
          ? "First Footstep"
          : n === 77
            ? "All 77 Districts Explored"
            : `${n} Districts Explored`,
      value: Math.min(s.districts, n),
      target: n,
      earned: s.districts >= n,
      requirement: `${n} self-recorded district${n === 1 ? "" : "s"}`,
    })),
    {
      id: "provinces-7",
      name: "Seven Provinces Explored",
      value: s.provinces,
      target: 7,
      earned: s.provinces === 7,
      requirement: "At least one self-recorded district in every province",
    },
  ];
}
export function districtStatus(p: PassportRecords, id: string) {
  return passportProgress(p).visited.includes(id)
    ? "visited"
    : p.wishlist.includes(id)
      ? "wishlist"
      : "unvisited";
}
export function setDistrictStatus(
  p: PassportRecords,
  id: string,
  status: string,
): PassportRecords {
  if (
    !districtById(id) ||
    !["visited", "wishlist", "unvisited"].includes(status)
  )
    return p;
  // Memories are a separate explicit record. Never silently delete them.
  return {
    ...p,
    visits: [
      ...p.visits.filter((d) => d !== id),
      ...(status === "visited" ? [id] : []),
    ],
    wishlist: [
      ...p.wishlist.filter((d) => d !== id),
      ...(status === "wishlist" ? [id] : []),
    ],
  };
}
export function memoryShareText(memory: TravelMemory) {
  return `${memory.title}\n${memory.destination} · ${districtById(memory.district)?.name ?? "Nepal"}\nSelf-recorded travel memory. Shared intentionally from Ghumne.`;
}
export const passportDistrictTotal = districts.length;
