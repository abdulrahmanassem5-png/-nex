import { prisma } from "@/lib/db";
import Link from "next/link";
import { ArrowRight, Box } from "lucide-react";
import { notFound } from "next/navigation";
import ReceivePOClient from "./ReceivePOClient";

export default async function ReceivePOPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const po = await prisma.purchaseOrder.findUnique({
    where: { id: params.id },
    include: {
      supplier: true,
      warehouse: true,
      lines: {
        include: { product: true }
      }
    }
  });

  if (!po || po.status === 'RECEIVED') return notFound();

  // Only pass lines that still need receiving
  const pendingLines = po.lines.filter(l => Number(l.qtyOrdered) > Number(l.qtyReceived));

  if (pendingLines.length === 0) {
    return (
      <div className="p-6 text-center">
        <h3 className="text-success font-bold text-xl mb-4">تم استلام جميع أصناف أمر الشراء مسبقاً!</h3>
        <Link href={`/purchases/${po.id}`} className="btn-primary inline-flex">رجوع للأمر</Link>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center gap-4">
          <Link href={`/purchases/${po.id}`} className="glass-panel p-2 hover:bg-surface-hover rounded-lg">
            <ArrowRight size={20} />
          </Link>
          <h2 className="page-title text-gradient">استلام بضاعة - أمر {po.number}</h2>
        </div>
      </div>

      <div className="glass-panel p-6 mb-6">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-muted">المورد</p>
            <p className="font-bold">{po.supplier.name}</p>
          </div>
          <div>
            <p className="text-sm text-muted">مستودع الاستلام</p>
            <p className="font-bold">{po.warehouse.name}</p>
          </div>
        </div>
      </div>

      <ReceivePOClient 
        purchaseOrderId={po.id} 
        supplierId={po.supplier.id}
        warehouseId={po.warehouse.id}
        lines={pendingLines} 
      />
    </div>
  );
}
