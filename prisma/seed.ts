import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required for seeding");
}

const pool = new Pool({
  connectionString,
  ssl: connectionString.includes("neon.tech")
    ? { rejectUnauthorized: false }
    : undefined,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const username = process.env.DOCTOR_USERNAME ?? "doctor";
  const password = process.env.DOCTOR_PASSWORD ?? "AcuActiv2026!";
  const name = process.env.DOCTOR_NAME ?? "Dr. Shlomi Gavish";
  const email = process.env.DOCTOR_EMAIL ?? "acuactiv@gmail.com";

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.doctor.upsert({
    where: { username },
    create: {
      username,
      passwordHash,
      name,
      email,
      clinicName: "Health Challenge Test",
    },
    update: {
      passwordHash,
      name,
      email,
    },
  });

  console.log(`Doctor portal user ready: ${username}`);

  // Seed default wellness products (category → product referral map) if empty.
  const { WELLNESS_PRODUCTS } = await import("../src/lib/wellness-products");
  const productCount = await prisma.product.count();
  if (productCount === 0) {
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
    console.log(`Seeded ${WELLNESS_PRODUCTS.length} default products`);
  } else {
    console.log(`Products already present: ${productCount}`);
  }
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
