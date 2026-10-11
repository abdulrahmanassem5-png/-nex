import { prisma } from "@/lib/db";
import { DashboardClient } from "./DashboardClient";

export default async function DashboardPage() {
  const productCount = await prisma.product.count();
  
  const lowStockCount = await prisma.product.count({
    where: {
      batches: {
        some: {
          qtyRemaining: { lt: 10 }
        }
      }
    }
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayMovementsCount = await prisma.stockMovement.count({
    where: { date: { gte: today }, status: 'POSTED' }
  });

  const allBatches = await prisma.batch.findMany({
    select: { qtyRemaining: true, unitCost: true, warehouse: { select: { name: true } } }
  });

  let totalValue = 0;
  const warehouseValues: Record<string, number> = {};
  
  for (const b of allBatches) {
    const val = Number(b.qtyRemaining) * Number(b.unitCost);
    totalValue += val;
    if (!warehouseValues[b.warehouse.name]) warehouseValues[b.warehouse.name] = 0;
    warehouseValues[b.warehouse.name] += val;
  }

  const warehousePieData = Object.keys(warehouseValues).map(name => ({
    name,
    value: warehouseValues[name]
  })).sort((a, b) => b.value - a.value);

  // 1. Recent Movements (Bottom Left)
  const recentMovementsData = await prisma.stockMovement.findMany({
    where: { status: "POSTED" },
    orderBy: { date: "desc" },
    take: 3,
    select: { type: true, number: true }
  });

  // 2. Low Stock Details (Bottom Middle)
  const products = await prisma.product.findMany({
    where: { minStock: { gt: 0 } },
    select: { name: true, minStock: true, batches: { select: { qtyRemaining: true } } }
  });

  const lowStockDetails = products.map(p => {
    const totalStock = p.batches.reduce((sum, b) => sum + Number(b.qtyRemaining), 0);
    const minStock = Number(p.minStock);
    return { name: p.name, minStock, totalStock, percentage: minStock > 0 ? (totalStock / minStock) * 100 : 100 };
  }).filter(p => p.totalStock <= p.minStock)
    .sort((a, b) => a.percentage - b.percentage)
    .slice(0, 3);

  // 3. 30-Day Area Chart
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);
  thirtyDaysAgo.setHours(0, 0, 0, 0);

  const ledgerEntries = await prisma.ledgerEntry.findMany({
    where: { date: { gte: thirtyDaysAgo } },
    select: { date: true, value: true }
  });

  const areaData = [];
  let currentValue = totalValue;
  const ledgerByDay: Record<string, number> = {};
  
  for (const entry of ledgerEntries) {
    const dayKey = entry.date.toISOString().split('T')[0];
    if (!ledgerByDay[dayKey]) ledgerByDay[dayKey] = 0;
    ledgerByDay[dayKey] += Number(entry.value); 
  }

  for (let i = 0; i < 30; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dayKey = date.toISOString().split('T')[0];
    const dayLabel = date.toLocaleDateString("ar-EG", { day: 'numeric', month: 'short' });
    
    areaData.unshift({ day: dayLabel, value: currentValue });
    currentValue -= (ledgerByDay[dayKey] || 0);
  }

  return (
    <DashboardClient 
      productCount={productCount}
      lowStockCount={lowStockCount}
      todayMovementsCount={todayMovementsCount}
      totalValue={totalValue}
      warehousePieData={warehousePieData}
      areaData={areaData}
      recentMovements={recentMovementsData}
      lowStockDetails={lowStockDetails}
    />
  );
}
