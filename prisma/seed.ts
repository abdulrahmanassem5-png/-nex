import { prisma } from "../src/lib/db";

async function main() {
  // 1. Create Units
  let piece = await prisma.unit.findFirst({ where: { symbol: "pcs" } });
  if (!piece) piece = await prisma.unit.create({ data: { name: "قطعة", symbol: "pcs" } });

  let carton = await prisma.unit.findFirst({ where: { symbol: "box" } });
  if (!carton) carton = await prisma.unit.create({ data: { name: "كرتونة", symbol: "box" } });

  let kg = await prisma.unit.findFirst({ where: { symbol: "kg" } });
  if (!kg) kg = await prisma.unit.create({ data: { name: "كيلوجرام", symbol: "kg" } });

  // 2. Create Warehouse
  let mainWarehouse = await prisma.warehouse.findUnique({ where: { code: "MAIN" } });
  if (!mainWarehouse) mainWarehouse = await prisma.warehouse.create({ data: { name: "المستودع الرئيسي", code: "MAIN" } });

  // 3. Create Categories
  let catGroceries = await prisma.category.findFirst({ where: { name: "بقالة" } });
  if (!catGroceries) catGroceries = await prisma.category.create({ data: { name: "بقالة" } });

  let catDairy = await prisma.category.findFirst({ where: { name: "ألبان وأجبان" } });
  if (!catDairy) catDairy = await prisma.category.create({ data: { name: "ألبان وأجبان" } });

  // 4. Create initial Admin User
  const bcrypt = require("bcryptjs");
  let admin = await prisma.user.findUnique({ where: { email: "admin" } });
  if (!admin) {
    admin = await prisma.user.create({
      data: {
        name: "مدير النظام",
        email: "admin",
        passwordHash: await bcrypt.hash("Admin@123", 10),
        role: "ADMIN",
        mustChangePassword: true,
      }
    });
  }

  // 5. Create Demo Products
  let tea = await prisma.product.findUnique({ where: { sku: "TEA-001" } });
  if (!tea) {
    await prisma.product.create({
      data: {
        name: "شاي العروسة 250 جم",
        sku: "TEA-001",
        categoryId: catGroceries.id,
        unitId: piece.id,
        trackExpiry: true,
      }
    });
  }

  let cheese = await prisma.product.findUnique({ where: { sku: "CHS-001" } });
  if (!cheese) {
    await prisma.product.create({
      data: {
        name: "جبنة عبور لاند فيتا 500 جم",
        sku: "CHS-001",
        categoryId: catDairy.id,
        unitId: carton.id,
        trackExpiry: true,
      }
    });
  }

  console.log("✅ تم حقن البيانات التجريبية بنجاح!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
