import { prisma as db } from "@/lib/db";
import Link from "next/link";
import { Plus, Printer } from "lucide-react";
import ReturnButton from "./ReturnButton";
import ExportExcelButton from "@/components/ExportExcelButton";

export default async function SalesPage() {
  const invoices = await db.salesInvoice.findMany({
    include: {
      customer: true,
      warehouse: true
    },
    orderBy: { createdAt: "desc" },
  });

  const exportData = invoices.map(inv => ({
    number: inv.number,
    date: inv.date.toLocaleDateString("ar-EG"),
    customer: inv.customer.name,
    warehouse: inv.warehouse.name,
    total: Number(inv.totalAmount),
    discount: Number(inv.discount),
    net: Number(inv.netAmount),
    status: inv.status === "POSTED" ? "مرحلة" : inv.status === "PARTIAL_RETURN" ? "مرتجع جزئي" : "مرتجع بالكامل"
  }));

  const exportHeaders = {
    number: "رقم الفاتورة",
    date: "التاريخ",
    customer: "العميل",
    warehouse: "المخزن",
    total: "الإجمالي",
    discount: "الخصم",
    net: "الصافي",
    status: "الحالة"
  };

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title text-gradient">فواتير المبيعات</h2>
        <div className="flex gap-4">
          <ExportExcelButton data={exportData} filename="Sales_Invoices" headers={exportHeaders} />
          <Link href="/sales/new" className="btn-primary" style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: 0, textDecoration: "none" }}>
            <Plus size={20} />
            <span>إنشاء فاتورة</span>
          </Link>
        </div>
      </div>

      <div className="glass-panel table-container stagger-1">
        <table className="data-table">
          <thead>
            <tr>
              <th>رقم الفاتورة</th>
              <th>التاريخ</th>
              <th>العميل</th>
              <th>المخزن</th>
              <th>الصافي (ج.م)</th>
              <th>الحالة</th>
              <th>خيارات</th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>
                  لا توجد فواتير مسجلة.
                </td>
              </tr>
            ) : (
              invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="font-num font-bold">
                    <Link href={`/sales/${inv.id}`} className="text-info hover:underline">
                      {inv.number}
                    </Link>
                  </td>
                  <td className="font-num">{inv.date.toLocaleDateString("ar-EG")}</td>
                  <td>{inv.customer.name}</td>
                  <td>{inv.warehouse.name}</td>
                  <td className="font-num font-bold text-info">{Number(inv.netAmount).toLocaleString("ar-EG")}</td>
                  <td>
                    {inv.status === "POSTED" && (
                      <span className="badge badge-emerald">مرحلة</span>
                    )}
                    {inv.status === "PARTIAL_RETURN" && (
                      <span className="badge badge-warning">مرتجع جزئي</span>
                    )}
                    {inv.status === "RETURNED" && (
                      <span className="badge" style={{ backgroundColor: "rgba(239, 68, 68, 0.2)", color: "#fca5a5" }}>مرتجع بالكامل</span>
                    )}
                  </td>
                  <td style={{ display: "flex", gap: "0.5rem" }}>
                    <Link href={`/print/sales/${inv.id}`} target="_blank" className="text-info hover:text-white p-2" title="طباعة">
                      <Printer size={18} />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
