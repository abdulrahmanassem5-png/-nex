import { prisma } from "@/lib/db";
import Link from "next/link";
import { ArrowRight, Box, CheckCircle } from "lucide-react";
import { notFound } from "next/navigation";

export default async function PurchaseOrderDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const po = await prisma.purchaseOrder.findUnique({
    where: { id: params.id },
    include: {
      supplier: true,
      warehouse: true,
      lines: {
        include: { product: true }
      },
      movements: true
    }
  });

  if (!po) return notFound();

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center gap-4">
          <Link href="/purchases" className="glass-panel p-2 hover:bg-surface-hover rounded-lg">
            <ArrowRight size={20} />
          </Link>
          <h2 className="page-title text-gradient">أمر شراء {po.number}</h2>
        </div>
        <div className="header-actions">
          <span className={`badge ${po.status === 'RECEIVED' ? 'badge-success' : po.status === 'PARTIAL' ? 'badge-warning' : 'badge-neutral'}`}>
            {po.status === 'RECEIVED' ? 'مستلم بالكامل' : po.status === 'PARTIAL' ? 'مستلم جزئياً' : 'مسودة / جاري'}
          </span>
          {po.status !== 'RECEIVED' && (
            <Link href={`/purchases/${po.id}/receive`} className="btn-primary flex items-center gap-2">
              <Box size={18} /> استلام البضاعة
            </Link>
          )}
        </div>
      </div>

      <div className="glass-panel p-6 mb-6 stagger-1">
        <div className="grid grid-cols-3 gap-6">
          <div>
            <p className="text-sm text-muted mb-1">المورد</p>
            <p className="font-bold">{po.supplier.name}</p>
          </div>
          <div>
            <p className="text-sm text-muted mb-1">تاريخ الأمر</p>
            <p className="font-bold">{po.orderDate.toLocaleDateString('ar-EG')}</p>
          </div>
          <div>
            <p className="text-sm text-muted mb-1">مستودع الاستلام المبدئي</p>
            <p className="font-bold">{po.warehouse.name}</p>
          </div>
        </div>
      </div>

      <div className="glass-panel p-6 stagger-2">
        <h3 className="font-bold text-lg mb-4 border-b border-b pb-2">الأصناف</h3>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>الصنف</th>
                <th>الكمية المطلوبة</th>
                <th>الكمية المستلمة</th>
                <th>تكلفة الوحدة المتوقعة</th>
                <th>الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              {po.lines.map(line => (
                <tr key={line.id}>
                  <td className="font-bold">{line.product.name} <br/><span className="text-sm text-muted font-normal">{line.product.sku}</span></td>
                  <td className="font-num">{Number(line.qtyOrdered)}</td>
                  <td className="font-num">
                    {Number(line.qtyReceived) === Number(line.qtyOrdered) ? (
                      <span className="text-success flex gap-1 items-center font-bold">
                        {Number(line.qtyReceived)} <CheckCircle size={14} />
                      </span>
                    ) : Number(line.qtyReceived) > 0 ? (
                      <span className="text-warning font-bold">{Number(line.qtyReceived)}</span>
                    ) : (
                      <span className="text-muted">{Number(line.qtyReceived)}</span>
                    )}
                  </td>
                  <td className="font-num">{Number(line.unitCost).toLocaleString('en-US')}</td>
                  <td className="font-num">{(Number(line.qtyOrdered) * Number(line.unitCost)).toLocaleString('en-US')}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={4} className="text-left font-bold py-4">الإجمالي:</td>
                <td className="font-num font-bold text-info py-4 text-xl">{Number(po.total).toLocaleString('en-US')} ج.م</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
