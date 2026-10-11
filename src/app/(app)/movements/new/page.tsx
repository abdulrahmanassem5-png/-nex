import { prisma } from "@/lib/db";
import NewMovementForm from "./NewMovementForm";

export default async function NewMovementPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sp = await searchParams;
  
  const products = await prisma.product.findMany({
    select: { id: true, name: true, sku: true, trackExpiry: true },
    orderBy: { name: "asc" }
  });

  const warehouses = await prisma.warehouse.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" }
  });

  return <NewMovementForm products={products} warehouses={warehouses} error={sp.error} />;
}
