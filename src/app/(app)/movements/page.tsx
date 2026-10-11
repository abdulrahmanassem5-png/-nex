import { prisma } from "@/lib/db";
import Link from "next/link";
import { Plus, ArrowDownToLine, ArrowUpFromLine, RefreshCcw } from "lucide-react";

export default async function MovementsPage() {
  const movements = await prisma.stockMovement.findMany({
    include: {
      warehouse: true,
      lines: {
        include: { product: true }
      }
    },
    orderBy: { date: "desc" },
    take: 50 // Limit for now
  });

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title text-gradient">حركات المخزون</h2>
        <Link href="/movements/new" className="btn-primary" style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: 0, textDecoration: "none" }}>
          <Plus size={20} />
          <span>إذن جديد</span>
        </Link>
      </div>

      <div className="glass-panel table-container stagger-1">
        <table className="data-table">
          <thead>
            <tr>
              <th>رقم الإذن</th>
              <th>التاريخ</th>
              <th>النوع</th>
              <th>المخزن</th>
              <th>إجمالي الأصناف</th>
              <th>البيان</th>
            </tr>
          </thead>
          <tbody>
            {movements.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>
                  لا توجد حركات مخزنية حتى الآن.
                </td>
              </tr>
            ) : (
              movements.map((mov) => {
                const totalLines = mov.lines.reduce((acc, l) => acc + Number(l.qty), 0);
                
                let typeIcon;
                let typeClass;
                let typeLabel;

                switch (mov.type) {
                  case "RECEIPT":
                    typeIcon = <ArrowDownToLine size={16} />;
                    typeClass = "badge-emerald";
                    typeLabel = "إضافة (وارد)";
                    break;
                  case "ISSUE":
                    typeIcon = <ArrowUpFromLine size={16} />;
                    typeClass = "badge-rose";
                    typeLabel = "صرف (صادر)";
                    break;
                  default:
                    typeIcon = <RefreshCcw size={16} />;
                    typeClass = "badge-gray";
                    typeLabel = "تسوية/نقل";
                }

                return (
                  <tr key={mov.id}>
                    <td className="font-num font-bold text-sm">
                      {mov.id.split("-")[0].toUpperCase()}
                    </td>
                    <td className="font-num">{mov.date.toLocaleDateString("ar-EG")}</td>
                    <td>
                      <span className={`badge ${typeClass}`} style={{ gap: "0.25rem", background: "rgba(255,255,255,0.1)" }}>
                        {typeIcon}
                        {typeLabel}
                      </span>
                    </td>
                    <td>{mov.warehouse?.name || "الرئيسي"}</td>
                    <td className="font-num font-bold">{totalLines}</td>
                    <td className="text-sm text-muted">
                      {mov.lines[0]?.product.name} {mov.lines.length > 1 ? `(+${mov.lines.length - 1})` : ""}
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
