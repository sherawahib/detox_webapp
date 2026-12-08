import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireDoctor } from "@/lib/portal-auth";
import { CATEGORIES } from "@/lib/questionnaire";
import { ensureDefaultProductsSeeded } from "@/lib/product-catalog";

function categoryNameFor(id: string | null | undefined) {
  if (!id) return null;
  return CATEGORIES.find((c) => c.id === id)?.name ?? id;
}

function slugify(input: string) {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return base || `prod-${Date.now().toString(36)}`;
}

export async function GET() {
  const doctor = await requireDoctor();
  if (!doctor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureDefaultProductsSeeded().catch(() => null);

  const products = await prisma.product.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return NextResponse.json({
    products,
    categories: CATEGORIES.map((c) => ({ id: c.id, name: c.name })),
  });
}

export async function POST(request: Request) {
  const doctor = await requireDoctor();
  if (!doctor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      description?: string;
      benefit?: string;
      price?: number;
      imageUrl?: string;
      categoryId?: string | null;
      active?: boolean;
      sortOrder?: number;
      slug?: string;
    };

    const name = body.name?.trim();
    if (!name) {
      return NextResponse.json({ error: "Product name is required" }, { status: 400 });
    }
    if (typeof body.price !== "number" || Number.isNaN(body.price) || body.price < 0) {
      return NextResponse.json({ error: "Valid price is required" }, { status: 400 });
    }
    if (!body.imageUrl?.trim()) {
      return NextResponse.json({ error: "Product image is required" }, { status: 400 });
    }

    const categoryId = body.categoryId?.trim() || null;
    if (categoryId && !CATEGORIES.some((c) => c.id === categoryId)) {
      return NextResponse.json({ error: "Invalid result category" }, { status: 400 });
    }

    if (categoryId) {
      const taken = await prisma.product.findFirst({ where: { categoryId } });
      if (taken) {
        return NextResponse.json(
          {
            error: `Another product is already mapped to “${categoryNameFor(categoryId)}”. Clear that mapping first.`,
          },
          { status: 409 },
        );
      }
    }

    let slug = (body.slug?.trim() || slugify(name)).slice(0, 60);
    const existingSlug = await prisma.product.findUnique({ where: { slug } });
    if (existingSlug) {
      slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
    }

    const product = await prisma.product.create({
      data: {
        slug,
        name,
        description: body.description?.trim() || "",
        benefit: body.benefit?.trim() || "",
        price: Math.round(body.price * 100) / 100,
        imageUrl: body.imageUrl.trim(),
        categoryId,
        categoryName: categoryNameFor(categoryId),
        active: body.active ?? true,
        sortOrder: body.sortOrder ?? 0,
      },
    });

    return NextResponse.json({ ok: true, product });
  } catch (error) {
    console.error("Create product error:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
