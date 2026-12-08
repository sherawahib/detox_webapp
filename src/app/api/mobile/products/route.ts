import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requirePatient } from "@/lib/patient-auth";
import {
  getTop3FromCatalog,
  loadActiveProducts,
  loadProductMap,
} from "@/lib/product-catalog";
import {
  parseCategoriesFromResultsJson,
  type OrderItemPayload,
} from "@/lib/wellness-products";

function generateOrderNumber() {
  const n = Date.now().toString(36).toUpperCase();
  return `HC-${n.slice(-8)}`;
}

export async function GET(request: Request) {
  const patient = await requirePatient(request);
  if (!patient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const latestAssessment = await prisma.assessment.findFirst({
      where: { patientId: patient.id },
      orderBy: { completedAt: "desc" },
      select: { id: true, completedAt: true, resultsJson: true },
    });

    const categories = parseCategoriesFromResultsJson(
      latestAssessment?.resultsJson ?? null,
    );
    const catalog = await loadActiveProducts();
    const recommendations = getTop3FromCatalog(categories, catalog);

    const orders = await prisma.productOrder
      .findMany({
        where: { patientId: patient.id },
        orderBy: { createdAt: "desc" },
        take: 20,
      })
      .catch(() => []);

    const purchasedProductIds = new Set<string>();
    for (const order of orders) {
      try {
        const items = JSON.parse(order.itemsJson) as OrderItemPayload[];
        for (const item of items) {
          purchasedProductIds.add(item.productId);
        }
      } catch {
        /* skip malformed */
      }
    }

    const pending = recommendations.filter(
      (r) => !purchasedProductIds.has(r.product.id),
    );

    return NextResponse.json({
      assessmentId: latestAssessment?.id ?? null,
      assessmentDate: latestAssessment?.completedAt.toISOString() ?? null,
      recommendations,
      pendingRecommendations: pending,
      orders: orders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        totalAmount: o.totalAmount,
        status: o.status,
        assessmentId: o.assessmentId,
        createdAt: o.createdAt.toISOString(),
        items: JSON.parse(o.itemsJson) as OrderItemPayload[],
      })),
      purchasedProductIds: [...purchasedProductIds],
    });
  } catch (error) {
    console.error("Products summary error:", error);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const patient = await requirePatient(request);
  if (!patient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      assessmentId?: string;
      items?: Array<{ productId: string; quantity?: number }>;
    };

    const rawItems = body.items ?? [];
    if (rawItems.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    let categories = parseCategoriesFromResultsJson(null);
    if (body.assessmentId) {
      const assessment = await prisma.assessment.findFirst({
        where: { id: body.assessmentId, patientId: patient.id },
        select: { resultsJson: true },
      });
      if (assessment) {
        categories = parseCategoriesFromResultsJson(assessment.resultsJson);
      }
    } else {
      const latest = await prisma.assessment.findFirst({
        where: { patientId: patient.id },
        orderBy: { completedAt: "desc" },
        select: { id: true, resultsJson: true },
      });
      if (latest) {
        categories = parseCategoriesFromResultsJson(latest.resultsJson);
      }
    }

    const catalog = await loadActiveProducts();
    const productMap = await loadProductMap();
    const ranked = getTop3FromCatalog(categories, catalog);
    const rankByProductId = Object.fromEntries(
      ranked.map((r) => [r.product.id, r]),
    );

    const orderItems: OrderItemPayload[] = [];
    let totalAmount = 0;

    for (const raw of rawItems) {
      const product = productMap[raw.productId];
      if (!product) {
        return NextResponse.json(
          { error: `Unknown product: ${raw.productId}` },
          { status: 400 },
        );
      }
      const qty = Math.max(1, raw.quantity ?? 1);
      const rankInfo = rankByProductId[product.id];
      orderItems.push({
        productId: product.id,
        name: product.name,
        categoryId: product.categoryId,
        categoryName: product.categoryName,
        categoryPercent: rankInfo?.categoryPercent ?? 0,
        rank: rankInfo?.rank ?? 0,
        price: product.price,
        quantity: qty,
      });
      totalAmount += product.price * qty;
    }

    const order = await prisma.productOrder.create({
      data: {
        patientId: patient.id,
        assessmentId: body.assessmentId ?? null,
        orderNumber: generateOrderNumber(),
        totalAmount: Math.round(totalAmount * 100) / 100,
        status: "completed",
        itemsJson: JSON.stringify(orderItems),
      },
    });

    return NextResponse.json({
      ok: true,
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        totalAmount: order.totalAmount,
        status: order.status,
        createdAt: order.createdAt.toISOString(),
        items: orderItems,
      },
    });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json({ error: "Checkout failed" }, { status: 500 });
  }
}
