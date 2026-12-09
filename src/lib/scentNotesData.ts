export type IngredientCategory =
  | "Warm & Spicy"
  | "Sweet & Gourmand"
  | "Woody & Resinous"
  | "Fresh & Fruity"
  | "Floral & Musk";

export interface ScentNoteAsset {
  id: string;
  name: string;
  subtitle: string;
  category: IngredientCategory;
  imageUrl: string;
  accentColor: string;
}

export const SCENT_NOTES_LIBRARY: ScentNoteAsset[] = [
  {
    id: "cinnamon",
    name: "Cinnamon",
    subtitle: "Whole curled Ceylon bark",
    category: "Warm & Spicy",
    imageUrl: "/images/ingredients/cinnamon.png",
    accentColor: "#B45309",
  },
  {
    id: "caramel",
    name: "Caramel",
    subtitle: "Golden-amber liquid caramel",
    category: "Sweet & Gourmand",
    imageUrl: "/images/ingredients/caramel.png",
    accentColor: "#D97706",
  },
  {
    id: "vanilla",
    name: "Vanilla",
    subtitle: "Madagascar pods & orchid",
    category: "Sweet & Gourmand",
    imageUrl: "/images/ingredients/vanilla.png",
    accentColor: "#C5A059",
  },
  {
    id: "amber",
    name: "Amber",
    subtitle: "Translucent amber resin",
    category: "Woody & Resinous",
    imageUrl: "/images/ingredients/amber.png",
    accentColor: "#C5A059",
  },
  {
    id: "smoky-woods",
    name: "Smoky Woods",
    subtitle: "Charred aromatic cedar",
    category: "Woody & Resinous",
    imageUrl: "/images/ingredients/smoky-woods.png",
    accentColor: "#44403C",
  },
  {
    id: "cardamom",
    name: "Cardamom",
    subtitle: "Whole green cardamom pods",
    category: "Warm & Spicy",
    imageUrl: "/images/ingredients/cardamom.png",
    accentColor: "#65A30D",
  },
  {
    id: "coconut",
    name: "Coconut",
    subtitle: "Fresh cracked coconut",
    category: "Fresh & Fruity",
    imageUrl: "/images/ingredients/coconut.png",
    accentColor: "#78716C",
  },
  {
    id: "pineapple",
    name: "Pineapple",
    subtitle: "Ripe tropical pineapple",
    category: "Fresh & Fruity",
    imageUrl: "/images/ingredients/pineapple.png",
    accentColor: "#CA8A04",
  },
  {
    id: "ginger",
    name: "Ginger",
    subtitle: "Raw sliced ginger root",
    category: "Warm & Spicy",
    imageUrl: "/images/ingredients/ginger.png",
    accentColor: "#CA8A04",
  },
  {
    id: "oud",
    name: "Oud",
    subtitle: "Dark resinous agarwood",
    category: "Woody & Resinous",
    imageUrl: "/images/ingredients/oud.png",
    accentColor: "#57534E",
  },
  {
    id: "honey",
    name: "Honey",
    subtitle: "Golden raw honeycomb",
    category: "Sweet & Gourmand",
    imageUrl: "/images/ingredients/honey.png",
    accentColor: "#EAB308",
  },
  {
    id: "coffee",
    name: "Coffee",
    subtitle: "Dark roasted coffee beans",
    category: "Sweet & Gourmand",
    imageUrl: "/images/ingredients/coffee.png",
    accentColor: "#451A03",
  },
  {
    id: "bergamot",
    name: "Bergamot",
    subtitle: "Fresh sliced bergamot",
    category: "Fresh & Fruity",
    imageUrl: "/images/ingredients/bergamot.png",
    accentColor: "#65A30D",
  },
  {
    id: "rose",
    name: "Rose",
    subtitle: "Deep fragrant rose petals",
    category: "Floral & Musk",
    imageUrl: "/images/ingredients/rose.png",
    accentColor: "#BE123C",
  },
  {
    id: "musk",
    name: "White Musk",
    subtitle: "Organic cotton & musk pod",
    category: "Floral & Musk",
    imageUrl: "/images/ingredients/musk.png",
    accentColor: "#78716C",
  },
];

export const SCENT_NOTES_BY_ID: Record<string, ScentNoteAsset> =
  Object.fromEntries(SCENT_NOTES_LIBRARY.map((n) => [n.id, n]));

export function resolveOrbitNoteAssets(
  orbitNoteIds?: string[],
  fallbackNames?: string[]
): ScentNoteAsset[] {
  if (orbitNoteIds && orbitNoteIds.length > 0) {
    const mapped = orbitNoteIds
      .map((id) => {
        if (id === "white-musk") return SCENT_NOTES_BY_ID["musk"];
        return SCENT_NOTES_BY_ID[id];
      })
      .filter(Boolean);
    if (mapped.length > 0) return mapped.slice(0, 3);
  }

  if (fallbackNames && fallbackNames.length > 0) {
    const matched: ScentNoteAsset[] = [];
    for (const raw of fallbackNames) {
      const lower = raw.toLowerCase();
      const found = SCENT_NOTES_LIBRARY.find(
        (n) => lower.includes(n.name.toLowerCase()) || n.id === lower
      );
      if (found && !matched.some((m) => m.id === found.id)) {
        matched.push(found);
      }
      if (matched.length === 3) break;
    }
    if (matched.length === 3) return matched;
  }

  return [
    SCENT_NOTES_BY_ID["cinnamon"],
    SCENT_NOTES_BY_ID["caramel"],
    SCENT_NOTES_BY_ID["vanilla"],
  ];
}

export function resolveBottleCutoutUrl(
  slug: string,
  fallbackImageUrl: string
): { cutoutUrl: string; isExactCutout: boolean } {
  const s = (slug || "").toLowerCase();
  if (s.includes("cinnamon")) {
    return { cutoutUrl: "/images/cinnamon-rush-cutout.png", isExactCutout: true };
  }
  if (s.includes("inferno")) {
    return { cutoutUrl: "/images/inferno-cutout.png", isExactCutout: true };
  }
  if (s.includes("coconut")) {
    return { cutoutUrl: "/images/coconut-nero-cutout.png", isExactCutout: true };
  }
  return { cutoutUrl: fallbackImageUrl, isExactCutout: false };
}
