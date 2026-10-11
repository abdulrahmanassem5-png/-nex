import { prisma } from "@/lib/db";
import Link from "next/link";
import { Plus, X } from "lucide-react";
import { createProduct } from "./actions";
import ImportCsvButton from "./ImportCsvButton";
import ExportExcelButton from "@/components/ExportExcelButton";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ modal?: string }>;
}) {
  const sp = await searchParams;
  const showAddModal = sp.modal === "add";

  const products = await prisma.product.findMany({
    include: {
      unit: true,
      category: true,
      batches: {
        where: { qtyRemaining: { gt: 0 } },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const units = await prisma.unit.findMany();

  const exportData = products.map(product => {
    const totalStock = product.batches.reduce((acc, b) => acc + Number(b.qtyRemaining), 0);
    return {
      sku: product.sku,
      name: product.name,
      unit: product.unit.name,
      trackExpiry: product.trackExpiry ? "نعم" : "لا",
      stock: totalStock
    };
  });

  const exportHeaders = {
    sku: "كود الصنف (SKU)",
    name: "اسم الصنف",
    unit: "الوحدة",
    trackExpiry: "تتبع الصلاحية",
    stock: "الرصيد المتاح"
  };

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title text-gradient">إدارة الأصناف</h2>
        <div style={{ display: "flex", gap: "1rem" }}>
          <ExportExcelButton data={exportData} filename="Products" headers={exportHeaders} />
          <ImportCsvButton />
          <Link href="?modal=add" className="btn-primary" style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: 0 }}>
            <Plus size={20} />
            <span>إضافة صنف</span>
          </Link>
        </div>
      </div>

      <div className="glass-panel table-container stagger-1">
        <table className="data-table">
          <thead>
            <tr>
              <th>كود الصنف (SKU)</th>
              <th>اسم الصنف</th>
              <th>الوحدة</th>
              <th>تتبع الصلاحية</th>
              <th>الرصيد المتاح</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>
                  لا توجد أصناف مسجلة. اضغط على "إضافة صنف" للبدء.
                </td>
              </tr>
            ) : (
              products.map((product) => {
                const totalStock = product.batches.reduce((acc, b) => acc + Number(b.qtyRemaining), 0);
                return (
                  <tr key={product.id}>
                    <td className="font-num font-bold">{product.sku}</td>
                    <td>{product.name}</td>
                    <td><span className="badge badge-brand">{product.unit.name}</span></td>
                    <td>{product.trackExpiry ? "نعم" : "لا"}</td>
                    <td className="font-num font-bold">{totalStock}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content">
            <div className="modal-header">
              <h3 className="modal-title">إضافة صنف جديد</h3>
              <Link href="/products" className="close-btn">
                <X size={24} />
              </Link>
            </div>
            <form action={createProduct} className="auth-form" style={{ textAlign: "right" }}>
              <div className="form-grid">
                <div className="input-group full-width">
                  <label htmlFor="name">اسم الصنف *</label>
                  <input type="text" id="name" name="name" className="input-field" required />
                </div>
                
                <div className="input-group">
                  <label htmlFor="sku">كود الصنف (SKU) *</label>
                  <input type="text" id="sku" name="sku" className="input-field" required />
                </div>

                <div className="input-group">
                  <label htmlFor="unitId">وحدة القياس *</label>
                  <select id="unitId" name="unitId" className="input-field" required>
                    <option value="">اختر الوحدة</option>
                    {units.map(u => (
                      <option key={u.id} value={u.id}>{u.name} ({u.symbol})</option>
                    ))}
                  </select>
                </div>

                <div className="input-group full-width" style={{ flexDirection: "row", alignItems: "center", gap: "1rem" }}>
                  <input type="checkbox" id="trackExpiry" name="trackExpiry" style={{ width: "1.25rem", height: "1.25rem" }} />
                  <label htmlFor="trackExpiry" style={{ cursor: "pointer" }}>تتبع تاريخ الصلاحية (FEFO)</label>
                </div>
              </div>

              <div className="modal-actions">
                <Link href="/products" className="btn-secondary" style={{ textDecoration: "none" }}>إلغاء</Link>
                <button type="submit" className="btn-primary" style={{ marginTop: 0 }}>حفظ الصنف</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
