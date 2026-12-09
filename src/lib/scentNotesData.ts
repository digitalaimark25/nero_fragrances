export type IngredientCategory =
  | "Warm & Spicy"
  | "Sweet & Gourmand"
  | "Woody & Resinous";

export interface ScentNoteAsset {
  id: string;
  name: string;
  subtitle: string;
  category: IngredientCategory;
  imageUrl: string;
  accentColor: string;
}

// All assets in SCENT_NOTES_LIBRARY are generated locally with Nano Banana (/public/notes/*.png)
export const SCENT_NOTES_LIBRARY: ScentNoteAsset[] = [
  {
    id: "cinnamon",
    name: "Cinnamon",
    subtitle: "Whole curled Ceylon sticks",
    category: "Warm & Spicy",
    imageUrl: "/notes/cinnamon.png",
    accentColor: "#B45309",
  },
  {
    id: "caramel",
    name: "Caramel",
    subtitle: "Glossy golden-amber caramel swirl",
    category: "Sweet & Gourmand",
    imageUrl: "/notes/caramel.png",
    accentColor: "#D97706",
  },
  {
    id: "vanilla",
    name: "Vanilla",
    subtitle: "Madagascar pods & white orchid",
    category: "Sweet & Gourmand",
    imageUrl: "/notes/vanilla.png",
    accentColor: "#C5A059",
  },
  {
    id: "amber",
    name: "Amber",
    subtitle: "Glowing warm amber resin",
    category: "Woody & Resinous",
    imageUrl: "/notes/amber.png",
    accentColor: "#C5A059",
  },
  {
    id: "smoky-woods",
    name: "Smoky Woods",
    subtitle: "Charred cedarwood & incense wisp",
    category: "Woody & Resinous",
    imageUrl: "/notes/smoky-woods.png",
    accentColor: "#44403C",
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
      .map((id) => SCENT_NOTES_BY_ID[id])
      .filter(Boolean);
    if (mapped.length === 3) return mapped;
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
