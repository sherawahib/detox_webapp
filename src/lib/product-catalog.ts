import { prisma } from "@/lib/db";
import { CATEGORIES } from "@/lib/questionnaire";
import {
  WELLNESS_PRODUCTS,
  type CategoryScoreInput,
  type RankedRecommendation,
  type WellnessProduct,
} from "@/lib/wellness-products";

export const RESULT_CATEGORY_OPTIONS = CATEGORIES.map((c) => ({
  id: c.id,
  name: c.name,
}));

export function toWellnessProduct(row: {
  slug: string;
  categoryId: string | null;
  categoryName: string | null;
  name: string;
  description: string;
  benefit: string;
  price: number;
  imageUrl: string;
}): WellnessProduct | null {
  if (!row.categoryId) return null;
  return {
    id: row.slug,
    categoryId: row.categoryId,
    categoryName: row.categoryName ?? row.categoryId,
    name: row.name,
    description: row.description,
    benefit: row.benefit,
    price: row.price,
    imageUrl: row.imageUrl,
  };
}

/** Active catalog from DB; falls back to hardcoded defaults if empty/unavailable. */
export async function loadActiveProducts(): Promise<WellnessProduct[]> {
  try {
    const rows = await prisma.product.findMany({
      where: { active: true, categoryId: { not: null } },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    const mapped = rows
      .map(toWellnessProduct)
      .filter((p): p is WellnessProduct => p != null);
    if (mapped.length > 0) return mapped;
  } catch (error) {
    console.warn("Product catalog DB load failed, using defaults:", error);
  }
  return WELLNESS_PRODUCTS;
}

export async function loadProductMap(): Promise<Record<string, WellnessProduct>> {
  const products = await loadActiveProducts();
  return Object.fromEntries(products.map((p) => [p.id, p]));
}

export function getTop3FromCatalog(
  categories: CategoryScoreInput[],
  products: WellnessProduct[],
): RankedRecommendation[] {
  const byCategory = Object.fromEntries(products.map((p) => [p.categoryId, p]));
  const sorted = [...categories].sort((a, b) => b.percent - a.percent).slice(0, 3);

  return sorted
    .map((cat, index) => {
      const product = byCategory[cat.categoryId];
      if (!product) return null;
      return {
        rank: (index + 1) as 1 | 2 | 3,
        categoryId: cat.categoryId,
        categoryName: cat.name,
        categoryPercent: cat.percent,
        product,
      };
    })
    .filter((r): r is RankedRecommendation => r != null);
}

export async function ensureDefaultProductsSeeded() {
  const count = await prisma.product.count();
  if (count > 0) return { seeded: false, count };

  await prisma.product.createMany({
    data: WELLNESS_PRODUCTS.map((p, index) => ({
      slug: p.id,
      name: p.name,
      description: p.description,
      benefit: p.benefit,
      price: p.price,
      imageUrl: p.imageUrl,
      categoryId: p.categoryId,
      categoryName: p.categoryName,
      active: true,
      sortOrder: index,
    })),
  });

  return { seeded: true, count: WELLNESS_PRODUCTS.length };
}
