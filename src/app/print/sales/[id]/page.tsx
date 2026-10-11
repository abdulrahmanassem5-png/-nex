import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import PrintPageClient from "./PrintPageClient";

export default async function SalesPrintRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const invoice = await prisma.salesInvoice.findUnique({
    where: { id },
    include: {
      customer: true,
      warehouse: true,
      lines: {
        include: {
          product: true
        }
      }
    }
  });

  if (!invoice) return notFound();

  // Convert Decimals to numbers for client components
  const invoiceData = {
    ...invoice,
    totalAmount: Number(invoice.totalAmount),
    discount: Number(invoice.discount),
    netAmount: Number(invoice.netAmount),
    lines: invoice.lines.map(l => ({
      ...l,
      qty: Number(l.qty),
      unitPrice: Number(l.unitPrice),
      total: Number(l.total)
    }))
  };

  return <PrintPageClient invoice={invoiceData} />;
}
