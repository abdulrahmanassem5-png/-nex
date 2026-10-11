"use client";

import { useState, useEffect } from "react";
import { Plus, Trash, ArrowRight } from "lucide-react";
import Link from "next/link";
import { processNewMovement } from "../actions";

// Types
type Product = { id: string; name: string; sku: string; trackExpiry: boolean };
type Warehouse = { id: string; name: string };
type LineItem = { productId: string; qty: string; unitCost: string; expiryDate: string };

// Note: In a real app we'd fetch this data via React Server Components and pass as props.
// For simplicity in this demo, we'll fetch via a quick API route or pass it in.
// Since we can't easily fetch without an API route here, I'll export a server wrapper 
// that passes the data to this client component. Let's assume we do that.

export default function NewMovementForm({ 
  products, warehouses, error 
}: { 
  products: Product[], warehouses: Warehouse[], error?: string 
}) {
  const [type, setType] = useState<"RECEIPT" | "ISSUE">("RECEIPT");
  const [lines, setLines] = useState<LineItem[]>([
    { productId: "", qty: "1", unitCost: "", expiryDate: "" }
  ]);
  const [barcodeInput, setBarcodeInput] = useState("");

  const addLine = () => {
    setLines([...lines, { productId: "", qty: "1", unitCost: "", expiryDate: "" }]);
  };

  const removeLine = (index: number) => {
    setLines(lines.filter((_, i) => i !== index));
  };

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
            setLines([{ productId: product.id, qty: "1", unitCost: "", expiryDate: "" }]);
          } else {
            setLines([...lines, { productId: product.id, qty: "1", unitCost: "", expiryDate: "" }]);
          }
        }
      } else {
        alert("لم يتم العثور على صنف بهذا الباركود!");
      }
      setBarcodeInput(""); // Clear input
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center gap-4">
          <Link href="/movements" className="glass-panel p-2 hover:bg-surface-hover rounded-lg">
            <ArrowRight size={20} />
          </Link>
          <h2 className="page-title text-gradient">تسجيل حركة جديدة</h2>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <p className="font-bold">خطأ: {error}</p>
        </div>
      )}

      <form action={processNewMovement} className="glass-panel p-6 stagger-1">
        {/* Hidden field to pass lines data as JSON */}
        <input type="hidden" name="linesData" value={JSON.stringify(lines)} />

        <div className="form-grid mb-8 pb-8 border-b border-b">
          <div className="input-group">
            <label>نوع الحركة</label>
            <select name="type" className="input-field" value={type} onChange={e => setType(e.target.value as any)}>
              <option value="RECEIPT">إضافة (وارد)</option>
              <option value="ISSUE">صرف (صادر)</option>
            </select>
          </div>

          <div className="input-group">
            <label>المستودع</label>
            <select name="warehouseId" className="input-field" required>
              {warehouses.map(w => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          </div>
          
          <div className="input-group">
            <label>التاريخ (اختياري)</label>
            <input type="datetime-local" name="date" className="input-field font-num" />
          </div>
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg">الأصناف</h3>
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
                  {type === "RECEIPT" && <th style={{ width: "150px" }}>التكلفة (للوحدة)</th>}
                  {type === "RECEIPT" && <th style={{ width: "200px" }}>تاريخ الصلاحية</th>}
                  <th style={{ width: "80px" }}>حذف</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((line, index) => {
                  const product = products.find(p => p.id === line.productId);
                  const showExpiry = product?.trackExpiry && type === "RECEIPT";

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
                          {products.map(p => (
                            <option key={p.id} value={p.id}>{p.sku} - {p.name}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input 
                          type="number" 
                          min="0.01" 
                          step="0.01"
                          className="input-field w-full font-num" 
                          required 
                          value={line.qty}
                          onChange={e => updateLine(index, "qty", e.target.value)}
                        />
                      </td>
                      {type === "RECEIPT" && (
                        <td>
                          <input 
                            type="number" 
                            min="0" 
                            step="0.01"
                            className="input-field w-full font-num" 
                            required 
                            value={line.unitCost}
                            onChange={e => updateLine(index, "unitCost", e.target.value)}
                          />
                        </td>
                      )}
                      {type === "RECEIPT" && (
                        <td>
                          {showExpiry ? (
                            <input 
                              type="date" 
                              className="input-field w-full font-num" 
                              required 
                              value={line.expiryDate}
                              onChange={e => updateLine(index, "expiryDate", e.target.value)}
                            />
                          ) : (
                            <span className="text-muted text-sm pr-2">غير مطلوب</span>
                          )}
                        </td>
                      )}
                      <td style={{ textAlign: "center" }}>
                        <button 
                          type="button" 
                          onClick={() => removeLine(index)}
                          className="text-danger hover:text-danger p-2"
                          disabled={lines.length === 1}
                        >
                          <Trash size={18} />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-b">
          <button type="submit" className="btn-primary flex items-center gap-2">
            حفظ واعتماد الحركة
          </button>
        </div>
      </form>
    </div>
  );
}
