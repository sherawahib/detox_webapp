import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireDoctor } from "@/lib/portal-auth";
import { CATEGORIES } from "@/lib/questionnaire";

type Params = { params: Promise<{ id: string }> };

function categoryNameFor(id: string | null | undefined) {
  if (!id) return null;
  return CATEGORIES.find((c) => c.id === id)?.name ?? id;
}

export async function PATCH(request: Request, { params }: Params) {
  const doctor = await requireDoctor();
  if (!doctor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const body = (await request.json()) as {
      name?: string;
      description?: string;
      benefit?: string;
      price?: number;
      imageUrl?: string;
      categoryId?: string | null;
      active?: boolean;
      sortOrder?: number;
    };

    const categoryId =
      body.categoryId === undefined
        ? undefined
        : body.categoryId?.trim()
          ? body.categoryId.trim()
          : null;

    if (categoryId && !CATEGORIES.some((c) => c.id === categoryId)) {
      return NextResponse.json({ error: "Invalid result category" }, { status: 400 });
    }

    if (categoryId) {
      const taken = await prisma.product.findFirst({
        where: { categoryId, NOT: { id } },
      });
      if (taken) {
        return NextResponse.json(
          {
            error: `Another product is already mapped to “${categoryNameFor(categoryId)}”.`,
          },
          { status: 409 },
        );
      }
    }

    if (typeof body.price === "number" && (Number.isNaN(body.price) || body.price < 0)) {
      return NextResponse.json({ error: "Invalid price" }, { status: 400 });
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name.trim() } : {}),
        ...(body.description !== undefined
          ? { description: body.description.trim() }
          : {}),
        ...(body.benefit !== undefined ? { benefit: body.benefit.trim() } : {}),
        ...(typeof body.price === "number"
          ? { price: Math.round(body.price * 100) / 100 }
          : {}),
        ...(body.imageUrl !== undefined ? { imageUrl: body.imageUrl.trim() } : {}),
        ...(categoryId !== undefined
          ? { categoryId, categoryName: categoryNameFor(categoryId) }
          : {}),
        ...(body.active !== undefined ? { active: body.active } : {}),
        ...(typeof body.sortOrder === "number" ? { sortOrder: body.sortOrder } : {}),
      },
    });

    return NextResponse.json({ ok: true, product });
  } catch (error) {
    console.error("Update product error:", error);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const doctor = await requireDoctor();
  if (!doctor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
}
