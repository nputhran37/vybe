export type WardrobeCategory =
  | "Tops"
  | "Bottoms"
  | "Dresses"
  | "Outerwear"
  | "Footwear"
  | "Accessories";

export const WARDROBE_CATEGORIES: WardrobeCategory[] = [
  "Tops",
  "Bottoms",
  "Dresses",
  "Outerwear",
  "Footwear",
  "Accessories",
];

export type GenderOption = "Women" | "Men" | "Unisex";

export const GENDER_OPTIONS: GenderOption[] = ["Women", "Men", "Unisex"];

export type Occasion =
  | "College"
  | "Casual outing"
  | "Date"
  | "Party"
  | "Office"
  | "Travel"
  | "Festive";

export const OCCASIONS: Occasion[] = [
  "College",
  "Casual outing",
  "Date",
  "Party",
  "Office",
  "Travel",
  "Festive",
];

export type Aesthetic =
  | "Minimal"
  | "Streetwear"
  | "Old Money"
  | "Casual"
  | "Chic"
  | "Vintage"
  | "Sporty";

export const AESTHETICS: Aesthetic[] = [
  "Minimal",
  "Streetwear",
  "Old Money",
  "Casual",
  "Chic",
  "Vintage",
  "Sporty",
];

export type FitOption = "Fitted" | "Regular" | "Relaxed" | "Oversized" | "Wide-leg";

export const FIT_OPTIONS: FitOption[] = [
  "Fitted",
  "Regular",
  "Relaxed",
  "Oversized",
  "Wide-leg",
];

export type PatternOption =
  | "Solid"
  | "Striped"
  | "Checked"
  | "Floral"
  | "Textured"
  | "Graphic";

export const PATTERN_OPTIONS: PatternOption[] = [
  "Solid",
  "Striped",
  "Checked",
  "Floral",
  "Textured",
  "Graphic",
];

export type WeatherOption = "Any" | "Warm" | "Mild" | "Cool" | "Rainy";

export const WEATHER_OPTIONS: WeatherOption[] = [
  "Any",
  "Warm",
  "Mild",
  "Cool",
  "Rainy",
];

export type ModestyOption =
  | "No preference"
  | "Balanced"
  | "Full coverage"
  | "Breezy / light";

export const MODESTY_OPTIONS: ModestyOption[] = [
  "No preference",
  "Balanced",
  "Full coverage",
  "Breezy / light",
];

export interface ColorOption {
  id: string;
  label: string;
  hex: string;
  group: "neutral" | "cool" | "warm" | "pastel" | "earth";
}

export const COLOR_OPTIONS: ColorOption[] = [
  { id: "black", label: "Black / Ink", hex: "#252323", group: "neutral" },
  { id: "white", label: "White / Ivory", hex: "#f5f1ed", group: "neutral" },
  { id: "beige", label: "Sand / Beige", hex: "#dad2bc", group: "neutral" },
  { id: "taupe", label: "Taupe / Brown", hex: "#a99985", group: "earth" },
  { id: "grey", label: "Grey / Slate", hex: "#70798c", group: "neutral" },
  { id: "dark-blue", label: "Dark Blue / Denim", hex: "#2b3a55", group: "cool" },
  { id: "pastel-blue", label: "Pastel Blue", hex: "#b8cad8", group: "pastel" },
  { id: "olive", label: "Olive / Sage", hex: "#6f7761", group: "earth" },
  { id: "blush", label: "Pastel Pink / Blush", hex: "#e4c9c3", group: "pastel" },
  { id: "rust", label: "Rust / Burgundy", hex: "#7a3b2e", group: "warm" },
];

export interface WardrobeItem {
  id: string;
  name: string;
  itemType: string;
  category: WardrobeCategory;
  color: string; // ColorOption.id
  colorLabel: string;
  pattern: PatternOption;
  fit: FitOption;
  style: Aesthetic;
  notes?: string;
  source: "upload" | "described";
  /** True when an image preview is stored in IndexedDB under this item's id. */
  hasImage: boolean;
  createdAt: string;
}

export interface StylingPreferences {
  gender: GenderOption;
  occasion: Occasion;
  aesthetic: Aesthetic;
  preferredColors: string[];
  preferredFit: FitOption | "Any";
  weather: WeatherOption;
  modesty: ModestyOption;
  /** Optional subset of wardrobe item IDs to prioritize (empty = all items). */
  focusItemIds: string[];
}

export interface OutfitPiece {
  id: string;
  role: WardrobeCategory;
  label: string;
  colorHex: string;
  colorLabel: string;
  source: "owned" | "missing";
  /** Present when source === "owned". */
  wardrobeItemId?: string;
  hasUploadedImage?: boolean;
  /** Present when source === "missing" and matched to a catalogue product. */
  productId?: string;
  /** Optional reason or note if no exact SKU exists (e.g. generic footwear pairing). */
  genericNote?: string;
}

export interface OutfitRecommendation {
  id: string;
  title: string;
  aesthetic: Aesthetic;
  occasion: Occasion;
  colorCompatibility: {
    score: number; // 0-100
    label: string;
    paletteHexes: string[];
  };
  occasionSuitability: string;
  whyItWorks: string;
  stylingTips: string[];
  pieces: OutfitPiece[];
  ownedCount: number;
  missingCount: number;
  missingProductIds: string[];
}

export interface RecommendationBatch {
  id: string;
  createdAt: string;
  preferences: StylingPreferences;
  outfits: OutfitRecommendation[];
  seed: number;
}
