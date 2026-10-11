import { prisma } from "@/lib/db";
import Link from "next/link";
import { ArrowRight, RotateCcw, CheckCircle } from "lucide-react";
import { notFound } from "next/navigation";

export default async function SalesInvoiceDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const invoice = await prisma.salesInvoice.findUnique({
    where: { id: params.id },
    include: {
      customer: true,
      warehouse: true,
      lines: {
        include: { product: true }
      },
      movement: true
    }
  });

  if (!invoice) return notFound();

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center gap-4">
          <Link href="/sales" className="glass-panel p-2 hover:bg-surface-hover rounded-lg">
            <ArrowRight size={20} />
          </Link>
          <h2 className="page-title text-gradient">فاتورة مبيعات {invoice.number}</h2>
        </div>
        <div className="header-actions">
          <span className={`badge ${invoice.status === 'RETURNED' ? 'badge-danger' : invoice.status === 'PARTIAL_RETURN' ? 'badge-warning' : 'badge-success'}`}>
            {invoice.status === 'RETURNED' ? 'مرتجعة بالكامل' : invoice.status === 'PARTIAL_RETURN' ? 'مرتجعة جزئياً' : 'مكتملة'}
          </span>
          {invoice.status !== 'RETURNED' && (
            <Link href={`/sales/${invoice.id}/return`} className="btn-danger flex items-center gap-2">
              <RotateCcw size={18} /> استرجاع بضاعة
            </Link>
          )}
        </div>
      </div>

      <div className="glass-panel p-6 mb-6 stagger-1">
        <div className="grid grid-cols-3 gap-6">
          <div>
            <p className="text-sm text-muted mb-1">العميل</p>
            <p className="font-bold">{invoice.customer.name}</p>
          </div>
          <div>
            <p className="text-sm text-muted mb-1">تاريخ الفاتورة</p>
            <p className="font-bold">{invoice.createdAt.toLocaleDateString('ar-EG')}</p>
          </div>
          <div>
            <p className="text-sm text-muted mb-1">مستودع الصرف</p>
            <p className="font-bold">{invoice.warehouse.name}</p>
          </div>
        </div>
      </div>

      <div className="glass-panel p-6 stagger-2">
        <h3 className="font-bold text-lg mb-4 border-b border-b pb-2">الأصناف المباعة</h3>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>الصنف</th>
                <th>الكمية المباعة</th>
                <th>الكمية المرتجعة</th>
                <th>سعر الوحدة</th>
                <th>الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              {invoice.lines.map(line => (
                <tr key={line.id} className={Number(line.qtyReturned) > 0 ? "bg-danger-subtle/10" : ""}>
                  <td className="font-bold">{line.product.name}</td>
                  <td className="font-num">{Number(line.qty)}</td>
                  <td className="font-num">
                    {Number(line.qtyReturned) > 0 ? (
                      <span className="text-danger font-bold">{Number(line.qtyReturned)}</span>
                    ) : (
                      <span className="text-muted">0</span>
                    )}
                  </td>
                  <td className="font-num">{Number(line.unitPrice).toLocaleString('en-US')}</td>
                  <td className="font-num">{(Number(line.qty) * Number(line.unitPrice)).toLocaleString('en-US')}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={4} className="text-left font-bold py-2">الإجمالي قبل الخصم:</td>
                <td className="font-num py-2 text-lg">
                  {/* Calculate original total before returns if needed, but the current totalAmount in DB is net of returns. Wait, totalAmount is gross after returns if we updated it, or we could just show the DB fields */}
                  {Number(invoice.totalAmount).toLocaleString('en-US')} ج.م
                </td>
              </tr>
              <tr>
                <td colSpan={4} className="text-left font-bold py-2">الخصم:</td>
                <td className="font-num py-2 text-danger">-{Number(invoice.discount).toLocaleString('en-US')} ج.م</td>
              </tr>
              <tr>
                <td colSpan={4} className="text-left font-bold py-4">الصافي الحالي:</td>
                <td className="font-num font-bold text-success py-4 text-xl">{Number(invoice.netAmount).toLocaleString('en-US')} ج.م</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
