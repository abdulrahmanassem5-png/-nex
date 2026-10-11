"use client";

import { useState } from "react";
import { returnPartialSalesInvoice } from "../../actions";
import { Check } from "lucide-react";

export default function ReturnSalesClient({ 
  invoiceId, 
  lines 
}: { 
  invoiceId: string, lines: any[] 
}) {
  const [returnData, setReturnData] = useState(
    lines.map(line => ({
      lineId: line.id,
      productId: line.productId,
      productName: line.product.name,
      qtyAvailableToReturn: Number(line.qty) - Number(line.qtyReturned),
      unitPrice: Number(line.unitPrice),
      // User inputs
      qtyToReturn: 0
    }))
  );

  const updateLine = (index: number, field: string, value: any) => {
    const newData = [...returnData];
    (newData[index] as any)[field] = value;
    setReturnData(newData);
  };

  const totalReturnAmount = returnData.reduce((sum, line) => sum + (line.qtyToReturn * line.unitPrice), 0);

  return (
    <form action={returnPartialSalesInvoice} className="glass-panel p-6 stagger-2">
      <input type="hidden" name="invoiceId" value={invoiceId} />
      <input type="hidden" name="returnData" value={JSON.stringify(returnData)} />

      <div className="table-container mb-6">
        <table className="data-table">
          <thead>
            <tr>
              <th>الصنف</th>
              <th>الكمية القابلة للإرجاع</th>
              <th>الكمية المسترجعة</th>
              <th>سعر الوحدة</th>
              <th>إجمالي المرتجع (للسطر)</th>
            </tr>
          </thead>
          <tbody>
            {returnData.map((line, idx) => (
              <tr key={line.lineId}>
                <td className="font-bold">{line.productName}</td>
                <td className="font-num text-muted">{line.qtyAvailableToReturn}</td>
                <td>
                  <input 
                    type="number" 
                    min="0" 
                    max={line.qtyAvailableToReturn}
                    step="0.01" 
                    required 
                    className="input-field w-full font-num"
                    value={line.qtyToReturn}
                    onChange={e => updateLine(idx, "qtyToReturn", Number(e.target.value))}
                  />
                </td>
                <td className="font-num">{line.unitPrice.toLocaleString('en-US')}</td>
                <td className="font-num font-bold text-danger">{(line.qtyToReturn * line.unitPrice).toLocaleString('en-US')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between items-center pt-4 border-t border-b">
        <div className="flex gap-4 items-center">
          <span className="text-muted font-bold">قيمة البضاعة المرتجعة:</span>
          <span className="text-xl font-bold font-num text-danger">{totalReturnAmount.toLocaleString("en-US")} ج.م</span>
        </div>
        <button type="submit" className="btn-danger flex items-center gap-2" disabled={totalReturnAmount <= 0}>
          <Check size={18} /> تأكيد الإرجاع (وإعادة البضاعة للمخزن)
        </button>
      </div>
      
      <p className="text-sm text-muted mt-4">
        * سيتم إنشاء قيد مخزني من نوع (SALES_RETURN) لإعادة هذه الكميات إلى المخزن أوتوماتيكياً.
        سيتم أيضاً إعادة احتساب صافي الفاتورة بناءً على قيمة البضاعة المسترجعة والخصومات المطبقة.
      </p>
    </form>
  );
}
