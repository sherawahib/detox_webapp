import { prisma } from "@/lib/db";
import { requireDoctor } from "@/lib/portal-auth";
import { redirect } from "next/navigation";
import { CATEGORIES } from "@/lib/questionnaire";
import { ensureDefaultProductsSeeded } from "@/lib/product-catalog";
import { ProductsAdminClient } from "@/components/portal/ProductsAdminClient";

export default async function ProductsPage() {
  const doctor = await requireDoctor();
  if (!doctor) redirect("/portal/login");

  await ensureDefaultProductsSeeded().catch(() => null);

  const products = await prisma.product.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1e3a5f]">Products</h1>
        <p className="mt-1 text-sm text-sky-700">
          Manage catalog products and set which assessment result refers each product.
        </p>
      </div>
      <ProductsAdminClient
        initialProducts={products}
        categories={CATEGORIES.map((c) => ({ id: c.id, name: c.name }))}
      />
    </div>
  );
}
