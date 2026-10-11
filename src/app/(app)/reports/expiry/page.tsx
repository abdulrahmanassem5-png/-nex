import { prisma } from "@/lib/db";
import Link from "next/link";
import { ArrowRight, AlertTriangle } from "lucide-react";

export default async function ExpiryReportPage() {
  const batches = await prisma.batch.findMany({
    where: {
      qtyRemaining: { gt: 0 },
      expiryDate: { not: null }
    },
    include: {
      product: true,
      warehouse: true
    },
    orderBy: { expiryDate: "asc" }
  });

  const now = new Date();
  
  return (
    <div>
      <div className="page-header">
        <div className="flex items-center gap-4">
          <Link href="/reports" className="glass-panel p-2 hover:bg-surface-hover rounded-lg">
            <ArrowRight size={20} />
          </Link>
          <h2 className="page-title text-gradient">تقرير تواريخ الصلاحية (FEFO)</h2>
        </div>
      </div>

      <div className="glass-panel table-container stagger-1">
        <table className="data-table">
          <thead>
            <tr>
              <th>الصنف</th>
              <th>المخزن</th>
              <th>رقم التشغيلة (Batch)</th>
              <th>تاريخ الصلاحية</th>
              <th>الكمية المتبقية</th>
              <th>حالة الصلاحية</th>
            </tr>
          </thead>
          <tbody>
            {batches.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: "2rem" }}>لا توجد بضاعة مسجلة بتاريخ صلاحية</td>
              </tr>
            ) : (
              batches.map(b => {
                const isExpired = b.expiryDate! < now;
                const diffTime = Math.abs(b.expiryDate!.getTime() - now.getTime());
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                const isNearExpiry = !isExpired && diffDays <= 60;
                
                return (
                  <tr key={b.id} style={{ 
                    backgroundColor: isExpired ? 'rgba(239, 68, 68, 0.1)' : isNearExpiry ? 'rgba(245, 158, 11, 0.1)' : 'transparent' 
                  }}>
                    <td className="font-bold">{b.product.name}</td>
                    <td>{b.warehouse.name}</td>
                    <td className="font-num">{b.batchNo || "---"}</td>
                    <td className="font-num font-bold">{b.expiryDate!.toLocaleDateString("ar-EG")}</td>
                    <td className="font-num">{Number(b.qtyRemaining)}</td>
                    <td>
                      {isExpired ? (
                        <span className="badge" style={{ backgroundColor: '#ef4444', color: 'white' }}>منتهية</span>
                      ) : isNearExpiry ? (
                        <span className="badge" style={{ backgroundColor: '#f59e0b', color: 'black' }}>متبقي {diffDays} يوم</span>
                      ) : (
                        <span className="badge badge-emerald">صالح</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
