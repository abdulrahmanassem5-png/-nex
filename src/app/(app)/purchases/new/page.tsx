import { prisma } from "@/lib/db";
import NewPurchaseForm from "./NewPurchaseForm";

export default async function NewPurchasePage() {
  const products = await prisma.product.findMany({
    select: { id: true, name: true, sku: true },
    orderBy: { name: "asc" }
  });

  const suppliers = await prisma.supplier.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" }
  });

  const warehouses = await prisma.warehouse.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" }
  });

  return <NewPurchaseForm products={products} suppliers={suppliers} warehouses={warehouses} />;
}
