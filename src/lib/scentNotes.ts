export type ScentNoteCategory =
  | "Warm & Spicy"
  | "Sweet & Gourmand"
  | "Woody & Resinous"
  | "Fresh & Fruity"
  | "Floral & Musk";

export interface CuratedScentNote {
  id: string;
  name: string;
  category: ScentNoteCategory;
  accentColor: string;
}

export const SCENT_NOTES: CuratedScentNote[] = [
  // Warm & Spicy
  { id: "cinnamon", name: "Cinnamon", category: "Warm & Spicy", accentColor: "#B45309" },
  { id: "cardamom", name: "Cardamom", category: "Warm & Spicy", accentColor: "#65A30D" },
  { id: "black-pepper", name: "Black Pepper", category: "Warm & Spicy", accentColor: "#44403C" },
  { id: "saffron", name: "Saffron", category: "Warm & Spicy", accentColor: "#C2410C" },
  { id: "ginger", name: "Ginger", category: "Warm & Spicy", accentColor: "#CA8A04" },

  // Sweet & Gourmand
  { id: "vanilla", name: "Vanilla", category: "Sweet & Gourmand", accentColor: "#D97706" },
  { id: "caramel", name: "Caramel", category: "Sweet & Gourmand", accentColor: "#B45309" },
  { id: "honey", name: "Honey", category: "Sweet & Gourmand", accentColor: "#EAB308" },
  { id: "tonka-bean", name: "Tonka Bean", category: "Sweet & Gourmand", accentColor: "#78350F" },
  { id: "coffee", name: "Coffee", category: "Sweet & Gourmand", accentColor: "#451A03" },

  // Woody & Resinous
  { id: "amber", name: "Amber", category: "Woody & Resinous", accentColor: "#C5A059" },
  { id: "oud", name: "Oud", category: "Woody & Resinous", accentColor: "#57534E" },
  { id: "sandalwood", name: "Sandalwood", category: "Woody & Resinous", accentColor: "#A16207" },
  { id: "cedarwood", name: "Cedarwood", category: "Woody & Resinous", accentColor: "#7C2D12" },
  { id: "smoky-woods", name: "Smoky Woods", category: "Woody & Resinous", accentColor: "#292524" },

  // Fresh & Fruity
  { id: "coconut", name: "Coconut", category: "Fresh & Fruity", accentColor: "#78716C" },
  { id: "pineapple", name: "Pineapple", category: "Fresh & Fruity", accentColor: "#CA8A04" },
  { id: "bergamot", name: "Bergamot", category: "Fresh & Fruity", accentColor: "#65A30D" },
  { id: "citrus", name: "Citrus", category: "Fresh & Fruity", accentColor: "#EA580C" },
  { id: "sea-salt", name: "Sea Salt", category: "Fresh & Fruity", accentColor: "#0284C7" },

  // Floral & Musk
  { id: "rose", name: "Rose", category: "Floral & Musk", accentColor: "#BE123C" },
  { id: "jasmine", name: "Jasmine", category: "Floral & Musk", accentColor: "#A16207" },
  { id: "lavender", name: "Lavender", category: "Floral & Musk", accentColor: "#7E22CE" },
  { id: "white-musk", name: "White Musk", category: "Floral & Musk", accentColor: "#78716C" },
];

export const SCENT_NOTES_BY_ID: Record<string, CuratedScentNote> = Object.fromEntries(
  SCENT_NOTES.map((note) => [note.id, note])
);

export function resolveOrbitNotes(
  orbitNoteIds?: string[],
  fallbackNames?: string[]
): CuratedScentNote[] {
  if (orbitNoteIds && orbitNoteIds.length > 0) {
    const mapped = orbitNoteIds
      .map((id) => SCENT_NOTES_BY_ID[id])
      .filter(Boolean);
    if (mapped.length > 0) return mapped.slice(0, 3);
  }

  if (fallbackNames && fallbackNames.length > 0) {
    const matched: CuratedScentNote[] = [];
    for (const raw of fallbackNames) {
      const lower = raw.toLowerCase();
      const found = SCENT_NOTES.find(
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
    SCENT_NOTES_BY_ID["amber"],
    SCENT_NOTES_BY_ID["vanilla"],
    SCENT_NOTES_BY_ID["white-musk"],
  ];
}
