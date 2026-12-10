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
  {
    id: "coconut",
    name: "Coconut",
    subtitle: "Fresh cracked coconut",
    category: "Fresh & Fruity",
    imageUrl: "/notes/coconut.png",
    accentColor: "#78716C",
  },
  {
    id: "pineapple",
    name: "Pineapple",
    subtitle: "Ripe golden pineapple wedge",
    category: "Fresh & Fruity",
    imageUrl: "/notes/pineapple.png",
    accentColor: "#CA8A04",
  },
  {
    id: "ginger",
    name: "Ginger",
    subtitle: "Fresh sliced organic ginger root",
    category: "Warm & Spicy",
    imageUrl: "/notes/ginger.png",
    accentColor: "#CA8A04",
  },
  {
    id: "oud",
    name: "Oud",
    subtitle: "Dark resinous agarwood bark",
    category: "Woody & Resinous",
    imageUrl: "/notes/oud.png",
    accentColor: "#57534E",
  },
  {
    id: "cardamom",
    name: "Cardamom",
    subtitle: "Whole green cardamom pods",
    category: "Warm & Spicy",
    imageUrl: "/notes/cardamom.png",
    accentColor: "#65A30D",
  },
  {
    id: "honey",
    name: "Honey",
    subtitle: "Golden dripping honeycomb",
    category: "Sweet & Gourmand",
    imageUrl: "/notes/honey.png",
    accentColor: "#EAB308",
  },
  {
    id: "coffee",
    name: "Coffee",
    subtitle: "Dark roasted espresso beans",
    category: "Sweet & Gourmand",
    imageUrl: "/notes/coffee.png",
    accentColor: "#451A03",
  },
  {
    id: "bergamot",
    name: "Bergamot",
    subtitle: "Fresh sliced green bergamot",
    category: "Fresh & Fruity",
    imageUrl: "/notes/bergamot.png",
    accentColor: "#65A30D",
  },
  {
    id: "rose",
    name: "Rose",
    subtitle: "Deep velvet rose petals",
    category: "Floral & Musk",
    imageUrl: "/notes/rose.png",
    accentColor: "#BE123C",
  },
  {
    id: "musk",
    name: "White Musk",
    subtitle: "White crystal & cotton blossom",
    category: "Floral & Musk",
    imageUrl: "/notes/musk.png",
    accentColor: "#78716C",
  },
];

export const SCENT_NOTES_BY_ID: Record<string, ScentNoteAsset> =
  Object.fromEntries(SCENT_NOTES_LIBRARY.map((n) => [n.id, n]));

import { ScentNoteItem } from "@/types/nero";

export function resolveOrbitNoteAssets(
  orbitNoteIds?: string[],
  fallbackNames?: string[],
  customLibrary?: ScentNoteItem[]
): ScentNoteAsset[] {
  const mergedMap: Record<string, ScentNoteAsset> = { ...SCENT_NOTES_BY_ID };
  if (customLibrary && customLibrary.length > 0) {
    for (const item of customLibrary) {
      mergedMap[item.id] = {
        id: item.id,
        name: item.name,
        subtitle: item.subtitle || "Botanical Extrait Note",
        category:
          (item.category as IngredientCategory) || "Warm & Spicy",
        imageUrl: item.imageUrl,
        accentColor: item.accentColor || "#C5A059",
      };
    }
  }
  const mergedList = Object.values(mergedMap);

  if (orbitNoteIds && orbitNoteIds.length > 0) {
    const mapped = orbitNoteIds
      .map((id) => {
        if (id === "white-musk") return mergedMap["musk"];
        return mergedMap[id];
      })
      .filter(Boolean);
    if (mapped.length >= 1) return mapped.slice(0, 3);
  }

  if (fallbackNames && fallbackNames.length > 0) {
    const matched: ScentNoteAsset[] = [];
    for (const raw of fallbackNames) {
      const lower = raw.toLowerCase();
      const found = mergedList.find(
        (n) => lower.includes(n.name.toLowerCase()) || n.id === lower
      );
      if (found && !matched.some((m) => m.id === found.id)) {
        matched.push(found);
      }
      if (matched.length === 3) break;
    }
    if (matched.length >= 1) return matched;
  }

  return [
    mergedMap["cinnamon"],
    mergedMap["caramel"],
    mergedMap["vanilla"],
  ];
}

export function resolveBottleCutoutUrl(
  slug: string,
  fallbackImageUrl: string,
  hasTransparentBg?: boolean,
  cutoutImage?: string
): { cutoutUrl: string; isExactCutout: boolean } {
  if (cutoutImage) {
    const isLikelyTransparent =
      Boolean(hasTransparentBg) ||
      cutoutImage.endsWith("-cutout.png") ||
      cutoutImage.includes("bottle-cutout");
    return {
      cutoutUrl: cutoutImage,
      isExactCutout: isLikelyTransparent || cutoutImage !== fallbackImageUrl,
    };
  }

  const s = (slug || "").toLowerCase();
  const isDefaultLocal = !fallbackImageUrl || fallbackImageUrl.startsWith("/images/");

  if (isDefaultLocal) {
    if (s.includes("cinnamon")) {
      return { cutoutUrl: "/images/cinnamon-rush-cutout.png", isExactCutout: true };
    }
    if (s.includes("inferno")) {
      return { cutoutUrl: "/images/inferno-cutout.png", isExactCutout: true };
    }
    if (s.includes("coconut")) {
      return { cutoutUrl: "/images/coconut-nero-cutout.png", isExactCutout: true };
    }
  }

  return {
    cutoutUrl: fallbackImageUrl,
    isExactCutout: Boolean(hasTransparentBg),
  };
}
