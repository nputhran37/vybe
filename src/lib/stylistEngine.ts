import { PRODUCTS } from "@/data/catalog";
import type { Product } from "@/types/store";
import {
  COLOR_OPTIONS,
  type Aesthetic,
  type ColorOption,
  type FitOption,
  type Occasion,
  type OutfitPiece,
  type OutfitRecommendation,
  type PatternOption,
  type StylingPreferences,
  type WardrobeCategory,
  type WardrobeItem,
} from "@/types/stylist";

export function getColorMeta(colorId: string): ColorOption {
  return (
    COLOR_OPTIONS.find((c) => c.id === colorId) ??
    COLOR_OPTIONS.find((c) => c.id === "beige")!
  );
}

/**
 * Lightweight mock attribute classifier for uploaded image filenames.
 * Always lets the user confirm or edit attributes before styling.
 */
export function inferAttributesFromFilename(filename: string): {
  category: WardrobeCategory;
  color: string;
  fit: FitOption;
  pattern: PatternOption;
  itemType: string;
} {
  const lower = filename
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/, "")
    .replace(/[-_]+/g, " ");

  let category: WardrobeCategory = "Tops";
  if (/(jean|denim|trouser|pant|skirt|short|cargo|jogger)/.test(lower)) {
    category = "Bottoms";
  } else if (/(dress|gown|slip|maxi|midi)/.test(lower)) {
    category = "Dresses";
  } else if (/(blazer|coat|trench|jacket|hoodie|cardigan|shrug)/.test(lower)) {
    category = "Outerwear";
  } else if (/(shoe|sneaker|boot|loafer|heel|flat|sandal|footwear)/.test(lower)) {
    category = "Footwear";
  } else if (/(bag|tote|belt|scarf|hat|cap|watch|jewel|sunglass)/.test(lower)) {
    category = "Accessories";
  }

  let color = "beige";
  if (/(navy|indigo|blue)/.test(lower) && /pastel|baby|sky|light/.test(lower))
    color = "pastel-blue";
  else if (/(navy|indigo|denim|blue)/.test(lower)) color = "dark-blue";
  else if (/(black|ink|charcoal|dark)/.test(lower)) color = "black";
  else if (/(white|ivory|cream|ecru|off white)/.test(lower)) color = "white";
  else if (/(grey|gray|slate)/.test(lower)) color = "grey";
  else if (/(taupe|brown|tan|camel|mocha)/.test(lower)) color = "taupe";
  else if (/(olive|sage|green|khaki)/.test(lower)) color = "olive";
  else if (/(pink|blush|rose)/.test(lower)) color = "blush";
  else if (/(rust|burgundy|maroon|wine|red)/.test(lower)) color = "rust";

  let fit: FitOption = "Regular";
  if (/wide/.test(lower)) fit = "Wide-leg";
  else if (/oversiz/.test(lower)) fit = "Oversized";
  else if (/(fitted|slim|crop|bodycon|tight)/.test(lower)) fit = "Fitted";
  else if (/(relax|loose|baggy)/.test(lower)) fit = "Relaxed";

  let pattern: PatternOption = "Solid";
  if (/stripe/.test(lower)) pattern = "Striped";
  else if (/(check|plaid|tartan|gingham)/.test(lower)) pattern = "Checked";
  else if (/floral|flower/.test(lower)) pattern = "Floral";
  else if (/(knit|linen|rib|textured|wool)/.test(lower)) pattern = "Textured";
  else if (/(graphic|print|logo)/.test(lower)) pattern = "Graphic";

  const cleanType = lower.replace(/[^a-z\s]/g, "").trim();
  const itemType =
    cleanType.length >= 3
      ? cleanType.charAt(0).toUpperCase() + cleanType.slice(1, 36)
      : category === "Bottoms"
        ? "Tailored trouser"
        : category === "Dresses"
          ? "Column dress"
          : category === "Outerwear"
            ? "Structured blazer"
            : category === "Footwear"
              ? "Minimal sneakers"
              : category === "Accessories"
                ? "Leather belt"
                : "Essential shirt";

  return { category, color, fit, pattern, itemType };
}

/**
 * Computes colour compatibility score (72–98) & descriptive rationale
 * for a list of color IDs.
 */
function scoreColorHarmony(colorIds: string[]): {
  score: number;
  label: string;
} {
  const unique = Array.from(new Set(colorIds));
  if (unique.length <= 1) {
    return { score: 96, label: "Tonal monochrome harmony" };
  }

  const metas = unique.map(getColorMeta);
  const neutralCount = metas.filter(
    (m) => m.group === "neutral" || m.group === "earth"
  ).length;
  const ratio = neutralCount / metas.length;

  if (unique.includes("black") && unique.includes("white")) {
    return { score: 95, label: "High-contrast classic pairing" };
  }
  if (ratio === 1) {
    return { score: 94, label: "Cohesive quiet-neutral palette" };
  }
  if (ratio >= 0.65) {
    return { score: 91, label: "Balanced accent anchored by neutrals" };
  }
  if (
    unique.includes("dark-blue") &&
    (unique.includes("white") ||
      unique.includes("beige") ||
      unique.includes("pastel-blue"))
  ) {
    return { score: 92, label: "Crisp denim tonal balance" };
  }
  if (ratio >= 0.5) {
    return { score: 87, label: "Easy complementary contrast" };
  }
  return { score: 81, label: "Bold editorial colour statement" };
}

/**
 * Maps a VYBE catalogue palette to approximate wardrobe color IDs.
 */
function paletteToColorIds(palette: Product["palette"]): string[] {
  switch (palette) {
    case "ink":
      return ["black", "dark-blue"];
    case "slate":
      return ["grey", "pastel-blue"];
    case "sand":
      return ["beige", "white"];
    case "taupe":
      return ["taupe", "rust"];
    case "cream":
      return ["white", "beige"];
  }
}

/**
 * Finds the best matching real product from VYBE's catalogue
 * for a missing category slot, avoiding capsules and respecting preferences.
 */
function findMatchingProduct(
  role: Exclude<WardrobeCategory, "Footwear">,
  anchorColors: string[],
  preferences: StylingPreferences,
  seedOffset: number,
  excludeIds: Set<string>
): Product | undefined {
  const baseCandidates = PRODUCTS.filter((p) => {
    if (p.category !== role || excludeIds.has(p.id)) return false;
    if (preferences.gender === "Men" && p.gender === "women") return false;
    return true;
  });
  const modestyFiltered =
    preferences.modesty === "Full coverage"
      ? baseCandidates.filter(
          (p) => !/(cami|slip)/i.test(p.name)
        )
      : baseCandidates;
  const fallbackAll =
    modestyFiltered.length > 0
      ? modestyFiltered
      : PRODUCTS.filter(
          (p) =>
            p.category === role &&
            !(
              preferences.modesty === "Full coverage" &&
              /(cami|slip)/i.test(p.name)
            )
        );
  const candidates =
    fallbackAll.length > 0 ? fallbackAll : baseCandidates;
  if (candidates.length === 0) return undefined;

  const scored = candidates.map((product) => {
    let score = 0;
    const pColors = paletteToColorIds(product.palette);
    const matchesPreferred = pColors.some((c) =>
      preferences.preferredColors.includes(c)
    );
    const harmonizesAnchor = pColors.some((c) => {
      const group = getColorMeta(c).group;
      return (
        group === "neutral" ||
        anchorColors.includes(c) ||
        (anchorColors.includes("dark-blue") &&
          (c === "white" || c === "beige" || c === "black"))
      );
    });

    if (matchesPreferred) score += 25;
    if (harmonizesAnchor) score += 18;
    if (
      preferences.weather === "Cool" &&
      (product.name.toLowerCase().includes("wool") ||
        product.name.toLowerCase().includes("merino") ||
        product.name.toLowerCase().includes("trench"))
    ) {
      score += 20;
    }
    if (
      preferences.weather === "Warm" &&
      (product.name.toLowerCase().includes("linen") ||
        product.name.toLowerCase().includes("cami") ||
        product.name.toLowerCase().includes("oxford"))
    ) {
      score += 20;
    }
    if (
      preferences.modesty === "Full coverage" &&
      product.name.toLowerCase().includes("cami")
    ) {
      score -= 30;
    }
    if (
      preferences.occasion === "Office" &&
      /(blazer|oxford|trouser|pleat)/i.test(product.name)
    ) {
      score += 22;
    }
    if (
      preferences.occasion === "Date" &&
      /(slip|silk|blazer|heel|pleat)/i.test(product.name)
    ) {
      score += 18;
    }

    // Deterministic slight rotation when user clicks "Try Another Combination"
    const hash = (product.id.charCodeAt(1) + seedOffset * 7) % 5;
    score += hash;
    return { product, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.product;
}

const FOOTWEAR_SUGGESTIONS: Record<Aesthetic, string> = {
  Minimal: "Clean white leather sneakers or matte black loafers",
  Streetwear: "Chunky neutral sneakers or retro court trainers",
  "Old Money": "Espresso suede loafers or low cream tennis sneakers",
  Casual: "Canvas low-top sneakers or tan leather slides",
  Chic: "Pointed slingback flats or sleek black ankle boots",
  Vintage: "Broken-in brown loafers or classic gum-sole trainers",
  Sporty: "Minimal monochrome running trainers",
};

const OCCASION_NOTES: Record<Occasion, string> = {
  College: "Comfortable enough for back-to-back lectures while looking put together.",
  "Casual outing": "Effortless daytime proportions that transition from coffee to errands.",
  Date: "Refined silhouette with soft texture contrast that feels intentional, never stiff.",
  Party: "Sharp framing and elevated finish that holds up cleanly under evening lighting.",
  Office: "Clean tailoring lines and balanced tones suited for focused workdays.",
  Travel: "Breathable layers that pack easily and stay sharp across long transit days.",
  Festive: "Elevated textures and poised proportions ready for warm celebrations.",
};

const AESTHETIC_TIPS: Record<Aesthetic, string[]> = {
  Minimal: [
    "Keep hardware and footwear tonal so the silhouette reads cleanly.",
    "Try a gentle half-tuck to define your waistline without adding bulk.",
  ],
  Streetwear: [
    "Play with volume contrast — relaxed outerwear over a clean base layer.",
    "Leave one collar button or hem undone for an unhurried drape.",
  ],
  "Old Money": [
    "Anchor the palette in two neutrals and let fabric texture do the talking.",
    "Add a subtle leather belt or structured tote for tailored polish.",
  ],
  Casual: [
    "Roll cuffs slightly to show wrists and soften structured fabrics.",
    "Keep accessories practical — one everyday carryall completes the look.",
  ],
  Chic: [
    "Balance sleek lines with one soft element like brushed leather or silk.",
    "Repeat one colour across top and accessory to tie the look together.",
  ],
  Vintage: [
    "Mix structured suiting pieces with relaxed denim or soft knits.",
    "Warm earth tones (sand, taupe, ink) give an effortless archival mood.",
  ],
  Sporty: [
    "Keep layers breathable and swap in crisp neutral trainers.",
    "Streamlined accessories keep the silhouette sharp on the move.",
  ],
};

function ownedToPiece(item: WardrobeItem): OutfitPiece {
  const c = getColorMeta(item.color);
  return {
    id: `owned-${item.id}`,
    role: item.category,
    label: `${item.colorLabel} ${item.itemType}`.trim(),
    colorHex: c.hex,
    colorLabel: item.colorLabel,
    source: "owned",
    wardrobeItemId: item.id,
    hasUploadedImage: item.hasImage,
  };
}

function productToPiece(
  product: Product,
  role: Exclude<WardrobeCategory, "Footwear">
): OutfitPiece {
  const primaryColorId = paletteToColorIds(product.palette)[0];
  const c = getColorMeta(primaryColorId);
  return {
    id: `missing-${product.id}`,
    role,
    label: product.name,
    colorHex: c.hex,
    colorLabel: c.label,
    source: "missing",
    productId: product.id,
  };
}

function buildOutfitTitle(
  aesthetic: Aesthetic,
  occasion: Occasion,
  index: number
): string {
  const bank: string[] = [
    `The ${aesthetic} ${occasion} Edit`,
    `Effortless ${occasion} Layers`,
    `${aesthetic} Everyday Uniform`,
    `Refined ${occasion} Balance`,
    `Off-Duty ${aesthetic} Study`,
  ];
  return bank[index % bank.length];
}

/**
 * Core rule-based outfit recommendation engine.
 * Prioritises items already present in the user's wardrobe first,
 * and fills only missing slots with matching VYBE catalogue pieces.
 */
export function generateOutfitRecommendations(
  wardrobe: WardrobeItem[],
  preferences: StylingPreferences,
  seed = 0
): OutfitRecommendation[] {
  const focusSet = new Set(preferences.focusItemIds);
  const pool =
    focusSet.size > 0
      ? wardrobe.filter((w) => focusSet.has(w.id))
      : wardrobe.slice();

  const byCat = (cat: WardrobeCategory) =>
    pool.filter((item) => item.category === cat);

  const ownedTops = byCat("Tops");
  const ownedBottoms = byCat("Bottoms");
  const ownedDresses = byCat("Dresses");
  const ownedOuterwear = byCat("Outerwear");
  const ownedFootwear = byCat("Footwear");
  const ownedAccessories = byCat("Accessories");

  const targetCount = 4;
  const outfits: OutfitRecommendation[] = [];
  const usedProductCombo = new Set<string>();

  for (let i = 0; i < targetCount; i += 1) {
    const pieces: OutfitPiece[] = [];
    const anchorColorIds: string[] = [];
    const slotExclude = new Set<string>(usedProductCombo);

    const pickOwned = (list: WardrobeItem[], offset = 0) =>
      list.length > 0 ? list[(i + seed + offset) % list.length] : undefined;

    const useDressRoute =
      ownedDresses.length > 0 && (i === 1 || (ownedBottoms.length === 0 && ownedTops.length === 0));

    if (useDressRoute) {
      const dress = pickOwned(ownedDresses)!;
      pieces.push(ownedToPiece(dress));
      anchorColorIds.push(dress.color);
    } else {
      // Bottom
      const ownedBottom = pickOwned(ownedBottoms);
      if (ownedBottom) {
        pieces.push(ownedToPiece(ownedBottom));
        anchorColorIds.push(ownedBottom.color);
      } else {
        const match = findMatchingProduct(
          "Bottoms",
          anchorColorIds,
          preferences,
          seed + i,
          slotExclude
        );
        if (match) {
          pieces.push(productToPiece(match, "Bottoms"));
          anchorColorIds.push(paletteToColorIds(match.palette)[0]);
          slotExclude.add(match.id);
        }
      }

      // Top
      const ownedTop = pickOwned(ownedTops);
      if (ownedTop) {
        pieces.push(ownedToPiece(ownedTop));
        anchorColorIds.push(ownedTop.color);
      } else {
        const match = findMatchingProduct(
          "Tops",
          anchorColorIds,
          preferences,
          seed + i + 1,
          slotExclude
        );
        if (match) {
          pieces.push(productToPiece(match, "Tops"));
          anchorColorIds.push(paletteToColorIds(match.palette)[0]);
          slotExclude.add(match.id);
        }
      }
    }

    // Outerwear (always for Cool/Rainy/Office/Date or owned, or alternate look)
    const wantsLayer =
      ownedOuterwear.length > 0 ||
      preferences.weather === "Cool" ||
      preferences.weather === "Rainy" ||
      preferences.occasion === "Office" ||
      i === 2;

    if (wantsLayer) {
      const ownedLayer = pickOwned(ownedOuterwear);
      if (ownedLayer) {
        pieces.push(ownedToPiece(ownedLayer));
        anchorColorIds.push(ownedLayer.color);
      } else {
        const match = findMatchingProduct(
          "Outerwear",
          anchorColorIds,
          preferences,
          seed + i + 2,
          slotExclude
        );
        if (match) {
          pieces.push(productToPiece(match, "Outerwear"));
          anchorColorIds.push(paletteToColorIds(match.palette)[0]);
          slotExclude.add(match.id);
        }
      }
    }

    // Accessory (on alternate looks or when owned)
    if (ownedAccessories.length > 0 || i === 0 || i === 3) {
      const ownedAcc = pickOwned(ownedAccessories);
      if (ownedAcc) {
        pieces.push(ownedToPiece(ownedAcc));
        anchorColorIds.push(ownedAcc.color);
      } else {
        const match = findMatchingProduct(
          "Accessories",
          anchorColorIds,
          preferences,
          seed + i + 3,
          slotExclude
        );
        if (match) {
          pieces.push(productToPiece(match, "Accessories"));
          anchorColorIds.push(paletteToColorIds(match.palette)[0]);
          slotExclude.add(match.id);
        }
      }
    }

    // Footwear (prioritise owned footwear; otherwise suggest a clean pairing note)
    const ownedShoe = pickOwned(ownedFootwear);
    if (ownedShoe) {
      pieces.push(ownedToPiece(ownedShoe));
      anchorColorIds.push(ownedShoe.color);
    } else {
      const suggestion =
      preferences.gender === "Men" && preferences.aesthetic === "Chic"
        ? "Polished black leather loafers or minimalist Chelsea boots"
        : FOOTWEAR_SUGGESTIONS[preferences.aesthetic];
      const shoeColor =
        anchorColorIds.includes("black") && i % 2 === 1 ? "black" : "white";
      pieces.push({
        id: `shoe-suggest-${i}`,
        role: "Footwear",
        label: suggestion,
        colorHex: getColorMeta(shoeColor).hex,
        colorLabel: shoeColor === "black" ? "Black" : "Neutral",
        source: "missing",
        genericNote: "Recommended finishing pair — wear any similar neutral shoe you own.",
      });
    }

    // Track first missing product to diversify subsequent outfits
    const firstMissing = pieces.find(
      (p) => p.source === "missing" && p.productId
    );
    if (firstMissing?.productId) {
      usedProductCombo.add(firstMissing.productId);
    }

    const harmony = scoreColorHarmony(anchorColorIds);
    const ownedPieces = pieces.filter((p) => p.source === "owned");
    const missingPieces = pieces.filter((p) => p.source === "missing");
    const missingProductIds = missingPieces
      .map((p) => p.productId)
      .filter((id): id is string => Boolean(id));

    const ownedLead = ownedPieces[0]?.label;
    const whyItWorks = ownedLead
      ? `Anchored around your ${ownedLead.toLowerCase()}, balanced with ${harmony.label.toLowerCase()} tailored for ${preferences.occasion.toLowerCase()} wear.`
      : `Built with ${harmony.label.toLowerCase()} and ${preferences.aesthetic.toLowerCase()} proportions ideal for ${preferences.occasion.toLowerCase()} plans.`;

    const paletteHexes = Array.from(
      new Set(pieces.map((p) => p.colorHex))
    ).slice(0, 5);

    const weatherTip =
      preferences.weather === "Warm"
        ? "Keep layers light and breathable — drape outerwear over your shoulders only indoors."
        : preferences.weather === "Cool"
          ? "Layering gives you warmth outdoors while staying sharp once inside."
          : preferences.weather === "Rainy"
            ? "Keep hemlines crisp and pair with wipe-clean footwear."
            : null;

    const tips = [
      ...AESTHETIC_TIPS[preferences.aesthetic].slice(0, weatherTip ? 1 : 2),
      ...(weatherTip ? [weatherTip] : []),
    ];

    outfits.push({
      id: `outfit-${seed}-${i + 1}`,
      title: buildOutfitTitle(preferences.aesthetic, preferences.occasion, i + seed),
      aesthetic: preferences.aesthetic,
      occasion: preferences.occasion,
      colorCompatibility: {
        score: harmony.score,
        label: harmony.label,
        paletteHexes,
      },
      occasionSuitability: OCCASION_NOTES[preferences.occasion],
      whyItWorks,
      stylingTips: tips,
      pieces,
      ownedCount: ownedPieces.length,
      missingCount: missingPieces.length,
      missingProductIds,
    });
  }

  return outfits;
}
