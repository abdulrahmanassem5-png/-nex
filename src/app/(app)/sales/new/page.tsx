import { prisma } from "@/lib/db";
import NewSalesForm from "./NewSalesForm";

export default async function NewSalesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sp = await searchParams;

  const products = await prisma.product.findMany({
    select: { id: true, name: true, sku: true, salePrice: true },
    orderBy: { name: "asc" }
  });

  const customers = await prisma.customer.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" }
  });

  const warehouses = await prisma.warehouse.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" }
  });

  const processedProducts = products.map(p => ({
    ...p,
    salePrice: Number(p.salePrice)
  }));

  return (
    <NewSalesForm 
      products={processedProducts} 
      customers={customers} 
      warehouses={warehouses} 
      error={sp.error} 
    />
  );
}
