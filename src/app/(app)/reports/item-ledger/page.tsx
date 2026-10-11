import { prisma } from "@/lib/db";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default async function ItemLedgerPage({
  searchParams,
}: {
  searchParams: Promise<{ productId?: string }>
}) {
  const sp = await searchParams;
  const productId = sp.productId;

  const products = await prisma.product.findMany({
    orderBy: { name: "asc" }
  });

  let ledger: any[] = [];
  if (productId) {
    ledger = await prisma.ledgerEntry.findMany({
      where: { productId },
      include: {
        warehouse: true,
        batch: true
      },
      orderBy: { date: "desc" }
    });
  }

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center gap-4">
          <Link href="/reports" className="glass-panel p-2 hover:bg-surface-hover rounded-lg">
            <ArrowRight size={20} />
          </Link>
          <h2 className="page-title text-gradient">حركة صنف (Item Ledger)</h2>
        </div>
      </div>

      <div className="glass-panel p-6 mb-6 stagger-1">
        <form method="GET" className="flex gap-4 items-end">
          <div className="input-group" style={{ flex: 1, maxWidth: "400px" }}>
            <label>اختر الصنف</label>
            <select name="productId" className="input-field" defaultValue={productId || ""} required>
              <option value="" disabled>--- اختر صنفاً ---</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.sku} - {p.name}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-primary">عرض السجل</button>
        </form>
      </div>

      {productId && (
        <div className="glass-panel table-container stagger-2">
          <table className="data-table">
            <thead>
              <tr>
                <th>التاريخ</th>
                <th>نوع الحركة</th>
                <th>المخزن</th>
                <th>التشغيلة (Batch)</th>
                <th>الكمية (وارد/منصرف)</th>
                <th>تكلفة الوحدة</th>
                <th>إجمالي القيمة</th>
              </tr>
            </thead>
            <tbody>
              {ledger.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: "center", padding: "2rem" }}>لا توجد حركات لهذا الصنف</td></tr>
              ) : (
                ledger.map(entry => {
                  const qtyChange = Number(entry.qtyChange);
                  const isPositive = qtyChange > 0;
                  return (
                    <tr key={entry.id}>
                      <td className="font-num">{entry.date.toLocaleString("ar-EG")}</td>
                      <td className="font-bold">{entry.type}</td>
                      <td>{entry.warehouse.name}</td>
                      <td className="font-num">{entry.batch?.batchNo || "---"}</td>
                      <td className="font-num font-bold" style={{ color: isPositive ? "#10b981" : "#ef4444" }}>
                        {isPositive ? "+" : ""}{qtyChange}
                      </td>
                      <td className="font-num">{Number(entry.unitCost).toLocaleString("ar-EG")}</td>
                      <td className="font-num">{Number(entry.value).toLocaleString("ar-EG")}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
