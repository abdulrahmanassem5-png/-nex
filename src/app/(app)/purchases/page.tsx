import { prisma } from "@/lib/db";
import Link from "next/link";
import { Plus, Clock, CheckCircle2, FileEdit } from "lucide-react";

export default async function PurchasesPage() {
  const pos = await prisma.purchaseOrder.findMany({
    include: {
      supplier: true,
      warehouse: true,
      lines: true
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title text-gradient">أوامر الشراء</h2>
        <Link href="/purchases/new" className="btn-primary" style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: 0, textDecoration: "none" }}>
          <Plus size={20} />
          <span>أمر شراء جديد</span>
        </Link>
      </div>

      <div className="glass-panel table-container stagger-1">
        <table className="data-table">
          <thead>
            <tr>
              <th>رقم الأمر</th>
              <th>التاريخ</th>
              <th>المورد</th>
              <th>المخزن</th>
              <th>الإجمالي (ج.م)</th>
              <th>الحالة</th>
            </tr>
          </thead>
          <tbody>
            {pos.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>
                  لا توجد أوامر شراء مسجلة.
                </td>
              </tr>
            ) : (
              pos.map((po) => {
                let statusBadge;
                switch (po.status) {
                  case "RECEIVED":
                    statusBadge = <span className="badge badge-emerald"><CheckCircle2 size={16} style={{ marginLeft: '4px' }}/> مستلم</span>;
                    break;
                  case "DRAFT":
                    statusBadge = <span className="badge" style={{ background: "rgba(255,255,255,0.1)" }}><FileEdit size={16} style={{ marginLeft: '4px' }}/> مسودة</span>;
                    break;
                  case "PARTIAL":
                    statusBadge = <span className="badge" style={{ background: "rgba(245, 158, 11, 0.2)", color: "#f59e0b" }}><Clock size={16} style={{ marginLeft: '4px' }}/> استلام جزئي</span>;
                    break;
                  default:
                    statusBadge = <span className="badge">{po.status}</span>;
                }

                return (
                  <tr key={po.id}>
                    <td className="font-num font-bold">
                      <Link href={`/purchases/${po.id}`} className="text-info hover:underline">
                        {po.number}
                      </Link>
                    </td>
                    <td className="font-num">{po.orderDate.toLocaleDateString("ar-EG")}</td>
                    <td>{po.supplier.name}</td>
                    <td>{po.warehouse.name}</td>
                    <td className="font-num font-bold">{Number(po.total).toLocaleString("ar-EG")}</td>
                    <td>{statusBadge}</td>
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
