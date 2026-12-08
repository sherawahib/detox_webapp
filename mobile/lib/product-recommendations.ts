export type WellnessProduct = {
  id: string;
  categoryId: string;
  categoryName: string;
  name: string;
  description: string;
  benefit: string;
  price: number;
  imageUrl: string;
};

export const WELLNESS_PRODUCTS: WellnessProduct[] = [
  {
    id: "prod-brain",
    categoryId: "brain",
    categoryName: "Mind & Brain",
    name: "Nero Plus",
    description:
      "Recommended for your Mind & Brain Test — supports focus, memory, and cognitive wellness when this category scores high.",
    benefit: "Mind & Brain Test support",
    price: 42.99,
    imageUrl:
      "https://images.unsplash.com/photo-1559757149-5c350d0d3c56?w=600&q=80&auto=format&fit=crop",
  },
  {
    id: "prod-ent",
    categoryId: "ent",
    categoryName: "Ear, Nose & Throat",
    name: "Sec Formula 5 HTP",
    description:
      "Recommended for your Ear, Nose & Throat Test — supports upper respiratory balance and ENT-related wellness.",
    benefit: "Ear, Nose & Throat Test support",
    price: 29.99,
    imageUrl:
      "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&q=80&auto=format&fit=crop",
  },
  {
    id: "prod-emotions",
    categoryId: "emotions",
    categoryName: "Emotions",
    name: "Detox Formula",
    description:
      "Recommended for your Emotions Test — supports mood balance, stress resilience, and emotional detox pathways.",
    benefit: "Emotions Test support",
    price: 34.99,
    imageUrl:
      "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600&q=80&auto=format&fit=crop",
  },
  {
    id: "prod-skin",
    categoryId: "skin",
    categoryName: "Skin",
    name: "Skin Care Formula",
    description:
      "Recommended for your Skin Test — supports skin clarity, tone, and toxin elimination through the skin.",
    benefit: "Skin Test support",
    price: 39.99,
    imageUrl:
      "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600&q=80&auto=format&fit=crop",
  },
  {
    id: "prod-digestive",
    categoryId: "digestive",
    categoryName: "Digestive System",
    name: "Probiotic",
    description:
      "Recommended for your Digestive System Test — supports gut flora balance, digestion, and intestinal detox.",
    benefit: "Digestive System Test support",
    price: 44.99,
    imageUrl:
      "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=600&q=80&auto=format&fit=crop",
  },
  {
    id: "prod-joints",
    categoryId: "joints",
    categoryName: "Joints & Muscles",
    name: "Glucosamine Collagen",
    description:
      "Recommended for your Joints & Muscles Test — supports joint comfort, mobility, and musculoskeletal wellness.",
    benefit: "Joints & Muscles Test support",
    price: 38.99,
    imageUrl:
      "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50e?w=600&q=80&auto=format&fit=crop",
  },
  {
    id: "prod-metabolism",
    categoryId: "metabolism",
    categoryName: "Metabolism",
    name: "Detox Formula",
    description:
      "Recommended for your Metabolism Test — supports metabolic balance, energy, and cleansing pathways.",
    benefit: "Metabolism Test support",
    price: 36.99,
    imageUrl:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80&auto=format&fit=crop",
  },
  {
    id: "prod-kidney",
    categoryId: "kidney",
    categoryName: "Kidney",
    name: "Kidney Support Detox",
    description:
      "Recommended for your Kidney Test — supports kidney filtration, urinary wellness, and renal detox.",
    benefit: "Kidney Test support",
    price: 27.99,
    imageUrl:
      "https://images.unsplash.com/photo-1597481499750-3fbd0f2c2f0e?w=600&q=80&auto=format&fit=crop",
  },
];

export type CategoryScore = {
  categoryId: string;
  name: string;
  percent: number;
};

type CategoryInput = {
  categoryId?: string;
  id?: string;
  name: string;
  percent: number;
};

/** Accept categoryId or legacy id field from stored assessment JSON. */
export function normalizeCategoryScores(categories: CategoryInput[] | undefined): CategoryScore[] {
  if (!categories?.length) return [];
  return categories
    .map((c) => ({
      categoryId: (c.categoryId ?? c.id ?? "").trim(),
      name: c.name,
      percent: Number.isFinite(c.percent) ? c.percent : 0,
    }))
    .filter((c) => c.categoryId.length > 0);
}

const CATEGORY_ICONS: Record<string, string> = {
  brain: "bulb-outline",
  ent: "ear-outline",
  emotions: "heart-outline",
  skin: "sparkles-outline",
  digestive: "nutrition-outline",
  joints: "body-outline",
  metabolism: "flame-outline",
  kidney: "water-outline",
};

export type RankedProductRecommendation = {
  rank: 1 | 2 | 3;
  categoryId: string;
  categoryName: string;
  categoryPercent: number;
  product: WellnessProduct;
};

export function getProductByCategoryId(categoryId: string): WellnessProduct | undefined {
  return WELLNESS_PRODUCTS.find((p) => p.categoryId === categoryId);
}

/** Top 3 highest category % → ranked products (#1 most recommended). */
export function getTop3ProductRecommendations(
  categories: CategoryInput[] | undefined,
): RankedProductRecommendation[] {
  const normalized = normalizeCategoryScores(categories);
  const sorted = [...normalized].sort((a, b) => b.percent - a.percent).slice(0, 3);

  return sorted
    .map((cat, index) => {
      const product = getProductByCategoryId(cat.categoryId);
      if (!product) return null;
      return {
        rank: (index + 1) as 1 | 2 | 3,
        categoryId: cat.categoryId,
        categoryName: cat.name,
        categoryPercent: cat.percent,
        product,
      };
    })
    .filter((r): r is RankedProductRecommendation => r != null);
}

export function getCategoryProductIcon(categoryId: string): string {
  return CATEGORY_ICONS[categoryId] ?? "medkit-outline";
}

export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export const RANK_LABELS: Record<number, string> = {
  1: "Top pick",
  2: "Also recommended",
  3: "Worth considering",
};

export const RANK_COLORS: Record<number, string> = {
  1: "#008587",
  2: "#0ea5e9",
  3: "#64748b",
};
