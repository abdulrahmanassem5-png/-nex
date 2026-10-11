"use client";

import { Undo2 } from "lucide-react";
import { returnSalesInvoice } from "./actions";

export default function ReturnButton({ invoiceId }: { invoiceId: string }) {
  return (
    <form action={async () => {
      if (confirm("هل أنت متأكد من إرجاع هذه الفاتورة؟ (سيتم إعادة البضاعة للمخزن)")) {
        await returnSalesInvoice(invoiceId);
      }
    }}>
      <button type="submit" className="text-danger hover:text-danger p-2" title="إرجاع الفاتورة للمخزن">
        <Undo2 size={18} />
      </button>
    </form>
  );
}
