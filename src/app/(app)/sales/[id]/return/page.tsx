import { prisma } from "@/lib/db";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import ReturnSalesClient from "./ReturnSalesClient";

export default async function ReturnSalesPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const invoice = await prisma.salesInvoice.findUnique({
    where: { id: params.id },
    include: {
      customer: true,
      warehouse: true,
      lines: {
        include: { product: true }
      }
    }
  });

  if (!invoice || invoice.status === 'RETURNED') return notFound();

  // Only pass lines that can still be returned
  const returnableLines = invoice.lines.filter(l => Number(l.qty) > Number(l.qtyReturned));

  if (returnableLines.length === 0) {
    return (
      <div className="p-6 text-center">
        <h3 className="text-danger font-bold text-xl mb-4">تم إرجاع جميع أصناف هذه الفاتورة مسبقاً!</h3>
        <Link href={`/sales/${invoice.id}`} className="btn-primary inline-flex">رجوع للفاتورة</Link>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center gap-4">
          <Link href={`/sales/${invoice.id}`} className="glass-panel p-2 hover:bg-surface-hover rounded-lg">
            <ArrowRight size={20} />
          </Link>
          <h2 className="page-title text-gradient">مرتجع مبيعات - فاتورة {invoice.number}</h2>
        </div>
      </div>

      <div className="glass-panel p-6 mb-6">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-muted">العميل</p>
            <p className="font-bold">{invoice.customer.name}</p>
          </div>
          <div>
            <p className="text-sm text-muted">مستودع المرتجع (لإعادة البضاعة)</p>
            <p className="font-bold">{invoice.warehouse.name}</p>
          </div>
        </div>
      </div>

      <ReturnSalesClient 
        invoiceId={invoice.id} 
        lines={returnableLines} 
      />
    </div>
  );
}
