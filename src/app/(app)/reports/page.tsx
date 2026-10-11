import { prisma } from "@/lib/db";
import ReportsClient from "./ReportsClient";

export default async function ReportsPage() {
  // 1. Inventory Valuation (Grouped by Warehouse)
  const batches = await prisma.batch.findMany({
    where: { qtyRemaining: { gt: 0 } },
    include: { warehouse: true }
  });

  const valuationByWarehouse = batches.reduce((acc, batch) => {
    const w = batch.warehouse.name;
    const value = Number(batch.qtyRemaining) * Number(batch.unitCost);
    if (!acc[w]) acc[w] = 0;
    acc[w] += value;
    return acc;
  }, {} as Record<string, number>);

  const valuationData = Object.keys(valuationByWarehouse).map(name => ({
    name,
    value: valuationByWarehouse[name]
  }));

  // 2. Sales Profitability (Recent invoices)
  const invoices = await prisma.salesInvoice.findMany({
    where: { status: "POSTED", movementId: { not: null } },
    include: {
      movement: { select: { totalValue: true } }
    },
    orderBy: { date: "asc" }
  });

  const profitData = invoices.map(inv => {
    const revenue = Number(inv.netAmount);
    const cost = Number(inv.movement?.totalValue || 0);
    return {
      name: inv.number,
      revenue,
      cost,
      profit: revenue - cost
    };
  });

  // 3. Customers and Suppliers balances
  // For simplicity, we just show counts in this dashboard, or you can calculate real balances later
  const customersCount = await prisma.customer.count();
  const suppliersCount = await prisma.supplier.count();

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title text-gradient">التقارير والإحصائيات</h2>
      </div>
      <ReportsClient 
        valuationData={valuationData} 
        profitData={profitData} 
        stats={{ customers: customersCount, suppliers: suppliersCount }} 
      />
    </div>
  );
}
