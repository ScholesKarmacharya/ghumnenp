import registry from "../../../GHUMNE_PASSPORT_DESIGN_REGISTRY.json";
export type StampShape = "mountain" | "oval" | "rectangle";
export type StampIdentity = {
  id: string;
  name: string;
  province: string;
  provinceName: string;
  collection: string;
  shape: StampShape;
  color: string;
  designVersion: string;
  classificationSources: string[];
};
export type StampCountry = {
  id: string;
  name: string;
  unitLabel: string;
  regionLabel: string;
  topLabel: string;
  bottomLabel: string;
  brand: { name: string; logo: string; width: number; height: number };
};
export const passportCountry: StampCountry = registry.country;
export const stampRegistry: readonly StampIdentity[] = registry.entries.map(
  (entry) => {
    if (
      !["mountain", "oval", "rectangle"].includes(entry.shape) ||
      !/^#[0-9a-f]{6}$/i.test(entry.color)
    )
      throw Error("Invalid reviewed stamp identity");
    return { ...entry, shape: entry.shape as StampShape };
  },
);
export const stampIdentity = (id: string) =>
  stampRegistry.find((s) => s.id === id);
export const stampSources = registry.sources;
