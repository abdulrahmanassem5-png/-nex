import { prisma } from "@/lib/db";
import Link from "next/link";
import { Plus, X } from "lucide-react";
import { createSupplier } from "./actions";

export default async function SuppliersPage({
  searchParams,
}: {
  searchParams: Promise<{ modal?: string }>;
}) {
  const sp = await searchParams;
  const showAddModal = sp.modal === "add";

  const suppliers = await prisma.supplier.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title text-gradient">الموردين</h2>
        <Link href="?modal=add" className="btn-primary" style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: 0, textDecoration: "none" }}>
          <Plus size={20} />
          <span>إضافة مورد</span>
        </Link>
      </div>

      <div className="glass-panel table-container stagger-1">
        <table className="data-table">
          <thead>
            <tr>
              <th>كود المورد</th>
              <th>اسم المورد</th>
              <th>رقم الهاتف</th>
              <th>البريد الإلكتروني</th>
              <th>تاريخ الإضافة</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>
                  لا يوجد موردين مسجلين.
                </td>
              </tr>
            ) : (
              suppliers.map((sup) => (
                <tr key={sup.id}>
                  <td className="font-num font-bold">{sup.code}</td>
                  <td>{sup.name}</td>
                  <td className="font-num">{sup.phone || "-"}</td>
                  <td>{sup.email || "-"}</td>
                  <td className="font-num">{sup.createdAt.toLocaleDateString("ar-EG")}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content">
            <div className="modal-header">
              <h3 className="modal-title">إضافة مورد جديد</h3>
              <Link href="/suppliers" className="close-btn">
                <X size={24} />
              </Link>
            </div>
            <form action={createSupplier} className="auth-form" style={{ textAlign: "right" }}>
              <div className="form-grid">
                <div className="input-group full-width">
                  <label htmlFor="name">اسم المورد *</label>
                  <input type="text" id="name" name="name" className="input-field" required />
                </div>
                
                <div className="input-group">
                  <label htmlFor="code">كود المورد *</label>
                  <input type="text" id="code" name="code" className="input-field" required />
                </div>

                <div className="input-group">
                  <label htmlFor="phone">رقم الهاتف</label>
                  <input type="tel" id="phone" name="phone" className="input-field font-num" />
                </div>
                
                <div className="input-group full-width">
                  <label htmlFor="email">البريد الإلكتروني</label>
                  <input type="email" id="email" name="email" className="input-field" />
                </div>
              </div>

              <div className="modal-actions">
                <Link href="/suppliers" className="btn-secondary" style={{ textDecoration: "none" }}>إلغاء</Link>
                <button type="submit" className="btn-primary" style={{ marginTop: 0 }}>حفظ المورد</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
