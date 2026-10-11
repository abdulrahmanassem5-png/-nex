"use client";

import { useState } from "react";
import { Plus, Trash, ArrowRight } from "lucide-react";
import Link from "next/link";
import { createPurchaseOrder } from "../actions";

type Product = { id: string; name: string; sku: string };
type Supplier = { id: string; name: string };
type Warehouse = { id: string; name: string };
type LineItem = { productId: string; qty: string; unitCost: string };

export default function NewPurchaseForm({ 
  products, suppliers, warehouses 
}: { 
  products: Product[], suppliers: Supplier[], warehouses: Warehouse[] 
}) {
  const [lines, setLines] = useState<LineItem[]>([
    { productId: "", qty: "1", unitCost: "" }
  ]);
  const [barcodeInput, setBarcodeInput] = useState("");

  const addLine = () => setLines([...lines, { productId: "", qty: "1", unitCost: "" }]);
  const removeLine = (index: number) => setLines(lines.filter((_, i) => i !== index));
  const updateLine = (index: number, field: keyof LineItem, value: string) => {
    const newLines = [...lines];
    newLines[index][field] = value;
    setLines(newLines);
  };

  const handleBarcodeScan = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const sku = barcodeInput.trim();
      if (!sku) return;

      const product = products.find(p => p.sku.toLowerCase() === sku.toLowerCase());
      if (product) {
        const existingIndex = lines.findIndex(l => l.productId === product.id);
        if (existingIndex >= 0) {
          const newLines = [...lines];
          newLines[existingIndex].qty = String(Number(newLines[existingIndex].qty) + 1);
          setLines(newLines);
        } else {
          if (lines.length === 1 && !lines[0].productId) {
            setLines([{ productId: product.id, qty: "1", unitCost: "" }]);
          } else {
            setLines([...lines, { productId: product.id, qty: "1", unitCost: "" }]);
          }
        }
      } else {
        alert("لم يتم العثور على صنف بهذا الباركود!");
      }
      setBarcodeInput(""); // Clear input
    }
  };

  const totalAmount = lines.reduce((acc, line) => {
    return acc + (Number(line.qty) || 0) * (Number(line.unitCost) || 0);
  }, 0);

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center gap-4">
          <Link href="/purchases" className="glass-panel p-2 hover:bg-surface-hover rounded-lg">
            <ArrowRight size={20} />
          </Link>
          <h2 className="page-title text-gradient">إنشاء أمر شراء جديد</h2>
        </div>
      </div>

      <form action={createPurchaseOrder} className="glass-panel p-6 stagger-1">
        <input type="hidden" name="linesData" value={JSON.stringify(lines)} />

        <div className="form-grid mb-8 pb-8 border-b border-b">
          <div className="input-group">
            <label>المورد</label>
            <select name="supplierId" className="input-field" required>
              <option value="">اختر المورد...</option>
              {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>

          <div className="input-group">
            <label>مستودع الاستلام المبدئي</label>
            <select name="warehouseId" className="input-field" required>
              {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg">الأصناف المطلوبة</h3>
            <div className="flex gap-4 items-center">
              <input 
                type="text" 
                className="input-field" 
                placeholder="قراءة الباركود هنا (أو كتابة SKU)..."
                value={barcodeInput}
                onChange={e => setBarcodeInput(e.target.value)}
                onKeyDown={handleBarcodeScan}
                style={{ width: "300px" }}
              />
              <button type="button" onClick={addLine} className="btn-secondary flex items-center gap-2 py-2 text-sm">
                <Plus size={16} /> إضافة صنف يدوياً
              </button>
            </div>
          </div>

          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>الصنف</th>
                  <th style={{ width: "150px" }}>الكمية</th>
                  <th style={{ width: "150px" }}>تكلفة الوحدة المتوقعة</th>
                  <th style={{ width: "150px" }}>الإجمالي</th>
                  <th style={{ width: "80px" }}>حذف</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((line, index) => {
                  const lineTotal = (Number(line.qty) || 0) * (Number(line.unitCost) || 0);
                  return (
                    <tr key={index}>
                      <td>
                        <select 
                          className="input-field w-full" 
                          required 
                          value={line.productId}
                          onChange={e => updateLine(index, "productId", e.target.value)}
                        >
                          <option value="">اختر الصنف...</option>
                          {products.map(p => <option key={p.id} value={p.id}>{p.sku} - {p.name}</option>)}
                        </select>
                      </td>
                      <td>
                        <input 
                          type="number" min="0.01" step="0.01" className="input-field w-full font-num" 
                          required value={line.qty} onChange={e => updateLine(index, "qty", e.target.value)}
                        />
                      </td>
                      <td>
                        <input 
                          type="number" min="0" step="0.01" className="input-field w-full font-num" 
                          required value={line.unitCost} onChange={e => updateLine(index, "unitCost", e.target.value)}
                        />
                      </td>
                      <td className="font-num font-bold">{lineTotal.toLocaleString("ar-EG")}</td>
                      <td style={{ textAlign: "center" }}>
                        <button 
                          type="button" onClick={() => removeLine(index)} disabled={lines.length === 1}
                          className="text-danger hover:text-danger p-2"
                        >
                          <Trash size={18} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-between items-center pt-4 border-t border-b">
          <div className="flex gap-4 items-center">
            <span className="text-muted font-bold">إجمالي الأمر:</span>
            <span className="text-2xl font-bold font-num text-info">{totalAmount.toLocaleString("ar-EG")} ج.م</span>
          </div>
          <button type="submit" className="btn-primary">حفظ أمر الشراء</button>
        </div>
      </form>
    </div>
  );
}
