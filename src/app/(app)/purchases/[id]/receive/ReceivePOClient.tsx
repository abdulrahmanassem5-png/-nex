"use client";

import { useState } from "react";
import { receivePurchaseOrder } from "../../actions";
import { Check } from "lucide-react";

export default function ReceivePOClient({ 
  purchaseOrderId, 
  supplierId,
  warehouseId,
  lines 
}: { 
  purchaseOrderId: string, supplierId: string, warehouseId: string, lines: any[] 
}) {
  const [receiveData, setReceiveData] = useState(
    lines.map(line => ({
      poLineId: line.id,
      productId: line.productId,
      productName: line.product.name,
      trackExpiry: line.product.trackExpiry,
      qtyOrdered: Number(line.qtyOrdered),
      qtyRemaining: Number(line.qtyOrdered) - Number(line.qtyReceived),
      unitCost: Number(line.unitCost),
      // User inputs
      qtyReceived: Number(line.qtyOrdered) - Number(line.qtyReceived),
      batchNo: "",
      expiryDate: ""
    }))
  );

  const updateLine = (index: number, field: string, value: any) => {
    const newData = [...receiveData];
    (newData[index] as any)[field] = value;
    setReceiveData(newData);
  };

  return (
    <form action={receivePurchaseOrder} className="glass-panel p-6 stagger-2">
      <input type="hidden" name="purchaseOrderId" value={purchaseOrderId} />
      <input type="hidden" name="supplierId" value={supplierId} />
      <input type="hidden" name="warehouseId" value={warehouseId} />
      <input type="hidden" name="receiveData" value={JSON.stringify(receiveData)} />

      <div className="table-container mb-6">
        <table className="data-table">
          <thead>
            <tr>
              <th>الصنف</th>
              <th>المتبقي</th>
              <th>الكمية المستلمة</th>
              <th>رقم التشغيلة (Batch)</th>
              <th>تاريخ الصلاحية</th>
            </tr>
          </thead>
          <tbody>
            {receiveData.map((line, idx) => (
              <tr key={line.poLineId}>
                <td className="font-bold">{line.productName}</td>
                <td className="font-num text-muted">{line.qtyRemaining}</td>
                <td>
                  <input 
                    type="number" 
                    min="0" 
                    max={line.qtyRemaining}
                    step="0.01" 
                    required 
                    className="input-field w-full font-num"
                    value={line.qtyReceived}
                    onChange={e => updateLine(idx, "qtyReceived", Number(e.target.value))}
                  />
                </td>
                <td>
                  <input 
                    type="text" 
                    className="input-field w-full"
                    placeholder="رقم الدفعة (اختياري)"
                    value={line.batchNo}
                    onChange={e => updateLine(idx, "batchNo", e.target.value)}
                    required={line.trackExpiry}
                  />
                </td>
                <td>
                  <input 
                    type="date" 
                    className="input-field w-full"
                    value={line.expiryDate}
                    onChange={e => updateLine(idx, "expiryDate", e.target.value)}
                    required={line.trackExpiry}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end pt-4 border-t border-b">
        <button type="submit" className="btn-success flex items-center gap-2">
          <Check size={18} /> تأكيد الاستلام (وإنشاء سند الإدخال)
        </button>
      </div>
    </form>
  );
}
