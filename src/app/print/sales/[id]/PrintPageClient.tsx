"use client";

import { useState, useEffect } from "react";
import { Printer } from "lucide-react";

type InvoiceData = {
  number: string;
  date: Date;
  customer: { name: string; phone: string | null };
  totalAmount: number;
  discount: number;
  netAmount: number;
  lines: {
    product: { name: string; sku: string };
    qty: number;
    unitPrice: number;
    total: number;
  }[];
};

export default function PrintPageClient({ invoice }: { invoice: InvoiceData }) {
  const [format, setFormat] = useState<"A4" | "80mm">("A4");

  useEffect(() => {
    // Optionally trigger print dialog on mount
    // window.print();
  }, []);

  return (
    <div className={`print-wrapper ${format}`}>
      {/* Non-printable controls */}
      <div className="no-print print-controls glass-panel">
        <div className="flex gap-4 items-center">
          <label className="font-bold">مقاس الطباعة:</label>
          <select value={format} onChange={e => setFormat(e.target.value as any)} className="input-field">
            <option value="A4">A4 (للشركات)</option>
            <option value="80mm">طابعة حرارية (80mm)</option>
          </select>
          <button onClick={() => window.print()} className="btn-primary flex gap-2 items-center" style={{ margin: 0 }}>
            <Printer size={18} /> طباعة الآن
          </button>
        </div>
      </div>

      {/* Printable Area */}
      <div className={`print-area format-${format}`}>
        <div className="print-header">
          <h1 className="company-name text-gradient">مخزني</h1>
          <h2 className="invoice-title">فاتورة مبيعات</h2>
          
          <div className="invoice-meta">
            <div>
              <strong>رقم الفاتورة:</strong> <span className="font-num">{invoice.number}</span>
            </div>
            <div>
              <strong>التاريخ:</strong> <span className="font-num">{new Date(invoice.date).toLocaleDateString("ar-EG")}</span>
            </div>
            <div>
              <strong>العميل:</strong> <span>{invoice.customer.name}</span>
            </div>
          </div>
        </div>

        <table className="print-table">
          <thead>
            <tr>
              <th>الصنف</th>
              <th style={{ width: "15%" }}>الكمية</th>
              <th style={{ width: "20%" }}>السعر</th>
              <th style={{ width: "25%" }}>الإجمالي</th>
            </tr>
          </thead>
          <tbody>
            {invoice.lines.map((l, i) => (
              <tr key={i}>
                <td>{l.product.name}</td>
                <td className="font-num">{l.qty}</td>
                <td className="font-num">{l.unitPrice}</td>
                <td className="font-num">{l.total}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="print-footer">
          <div className="totals">
            <div className="total-row">
              <span>الإجمالي:</span>
              <span className="font-num">{invoice.totalAmount} ج.م</span>
            </div>
            {invoice.discount > 0 && (
              <div className="total-row discount">
                <span>الخصم:</span>
                <span className="font-num">{invoice.discount} ج.م</span>
              </div>
            )}
            <div className="total-row net">
              <span>الصافي:</span>
              <span className="font-num">{invoice.netAmount} ج.م</span>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        /* Print Route Base Styles */
        body {
          background: var(--bg) !important;
        }

        .print-controls {
          max-width: 800px;
          margin: 2rem auto;
          padding: 1.5rem;
          display: flex;
          justify-content: space-between;
        }

        .print-area {
          background: white;
          color: black;
          margin: 0 auto;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
        }

        .format-A4 {
          width: 210mm;
          min-height: 297mm;
          padding: 20mm;
          border-radius: 8px;
        }

        .format-80mm {
          width: 80mm;
          padding: 5mm;
          border-radius: 0;
          font-size: 12px;
        }

        .company-name {
          font-size: 2rem;
          font-weight: 800;
          text-align: center;
          margin-bottom: 0.5rem;
        }

        .invoice-title {
          text-align: center;
          font-size: 1.25rem;
          margin-bottom: 1.5rem;
          color: #333;
        }

        .invoice-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 1rem;
          justify-content: space-between;
          margin-bottom: 2rem;
          border-bottom: 2px solid #eee;
          padding-bottom: 1rem;
        }
        
        .format-80mm .invoice-meta {
          flex-direction: column;
          gap: 0.25rem;
        }

        .print-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 2rem;
        }

        .print-table th,
        .print-table td {
          border-bottom: 1px solid #ddd;
          padding: 0.75rem 0.5rem;
          text-align: right;
        }

        .format-80mm .print-table th,
        .format-80mm .print-table td {
          padding: 0.25rem;
        }

        .print-footer {
          display: flex;
          justify-content: flex-end;
          border-top: 2px solid #eee;
          padding-top: 1rem;
        }

        .totals {
          width: 250px;
        }
        
        .format-80mm .totals {
          width: 100%;
        }

        .total-row {
          display: flex;
          justify-content: space-between;
          padding: 0.5rem 0;
          font-weight: bold;
        }

        .total-row.net {
          font-size: 1.25rem;
          border-top: 2px solid #333;
          margin-top: 0.5rem;
          padding-top: 0.5rem;
        }

        @media print {
          body {
            background: white !important;
          }
          .no-print {
            display: none !important;
          }
          .bg-grid {
            display: none !important;
          }
          .print-area {
            box-shadow: none !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .format-A4 {
            width: 100% !important;
            border: none !important;
          }
          .format-80mm {
            width: 78mm !important; 
            /* standard 80mm rolls have 72mm printable width approx */
            margin: 0 auto !important;
          }
          @page {
            margin: 0; 
          }
        }
      `}</style>
    </div>
  );
}
