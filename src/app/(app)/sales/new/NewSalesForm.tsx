"use client";

import { useState } from "react";
import { Plus, Trash, ArrowRight, Save, Printer } from "lucide-react";
import Link from "next/link";
import { createSalesInvoice } from "../actions";

type Product = { id: string; name: string; sku: string; salePrice: number };
type Customer = { id: string; name: string };
type Warehouse = { id: string; name: string };
type LineItem = { productId: string; qty: string; unitPrice: string };

export default function NewSalesForm({ 
  products, customers, warehouses, error
}: { 
  products: Product[], customers: Customer[], warehouses: Warehouse[], error?: string
}) {
  const [lines, setLines] = useState<LineItem[]>([
    { productId: "", qty: "1", unitPrice: "" }
  ]);
  const [discount, setDiscount] = useState("0");
  const [barcodeInput, setBarcodeInput] = useState("");

  const addLine = () => setLines([...lines, { productId: "", qty: "1", unitPrice: "" }]);
  const removeLine = (index: number) => setLines(lines.filter((_, i) => i !== index));
  
  const updateLine = (index: number, field: keyof LineItem, value: string) => {
    const newLines = [...lines];
    newLines[index][field] = value;
    
    // Auto-fill price when product is selected
    if (field === "productId") {
      const selectedProduct = products.find(p => p.id === value);
      if (selectedProduct) {
        newLines[index].unitPrice = String(selectedProduct.salePrice);
      }
    }
    
    setLines(newLines);
  };

  const handleBarcodeScan = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const sku = barcodeInput.trim();
      if (!sku) return;

      const product = products.find(p => p.sku.toLowerCase() === sku.toLowerCase());
      if (product) {
        // Check if already in lines
        const existingIndex = lines.findIndex(l => l.productId === product.id);
        if (existingIndex >= 0) {
          const newLines = [...lines];
          newLines[existingIndex].qty = String(Number(newLines[existingIndex].qty) + 1);
          setLines(newLines);
        } else {
          // If the first line is empty, replace it. Otherwise, add new line
          if (lines.length === 1 && !lines[0].productId) {
            setLines([{ productId: product.id, qty: "1", unitPrice: String(product.salePrice) }]);
          } else {
            setLines([...lines, { productId: product.id, qty: "1", unitPrice: String(product.salePrice) }]);
          }
        }
      } else {
        alert("لم يتم العثور على صنف بهذا الباركود!");
      }
      setBarcodeInput(""); // Clear input
    }
  };

  const totalAmount = lines.reduce((acc, line) => {
    return acc + (Number(line.qty) || 0) * (Number(line.unitPrice) || 0);
  }, 0);

  const netAmount = totalAmount - (Number(discount) || 0);

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center gap-4">
          <Link href="/sales" className="glass-panel p-2 hover:bg-surface-hover rounded-lg">
            <ArrowRight size={20} />
          </Link>
          <h2 className="page-title text-gradient">فاتورة مبيعات جديدة</h2>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <p className="font-bold">خطأ: {error}</p>
        </div>
      )}

      <form action={createSalesInvoice} className="glass-panel p-6 stagger-1">
        <input type="hidden" name="linesData" value={JSON.stringify(lines)} />

        <div className="form-grid mb-8 pb-8 border-b border-b">
          <div className="input-group">
            <label>العميل *</label>
            <select name="customerId" className="input-field" required>
              <option value="">اختر العميل...</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div className="input-group">
            <label>مستودع الصرف *</label>
            <select name="warehouseId" className="input-field" required>
              {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg">الأصناف المبيعة</h3>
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
                  <th style={{ width: "150px" }}>سعر البيع للوحدة</th>
                  <th style={{ width: "150px" }}>الإجمالي</th>
                  <th style={{ width: "80px" }}>حذف</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((line, index) => {
                  const lineTotal = (Number(line.qty) || 0) * (Number(line.unitPrice) || 0);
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
                          required value={line.unitPrice} onChange={e => updateLine(index, "unitPrice", e.target.value)}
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

        <div className="flex flex-col gap-4 pt-4 border-t border-b" style={{ maxWidth: "400px", margin: "0 auto 0 0" }}>
          
          <div className="flex justify-between items-center text-lg">
            <span className="text-muted">إجمالي الفاتورة:</span>
            <span className="font-num">{totalAmount.toLocaleString("ar-EG")} ج.م</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-muted">خصم (ج.م):</span>
            <input 
              type="number" 
              name="discount" 
              className="input-field w-32 font-num text-left" 
              value={discount} 
              onChange={e => setDiscount(e.target.value)} 
              min="0" 
              step="0.01" 
            />
          </div>

          <div className="flex justify-between items-center text-xl font-bold mt-2 pt-4 border-t border-b">
            <span className="text-white">الصافي المطلوب:</span>
            <span className="font-num text-info">{netAmount.toLocaleString("ar-EG")} ج.م</span>
          </div>
          
          <div className="flex gap-2 mt-4">
            <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
              <Save size={18} /> حفظ وترحيل الفاتورة
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
