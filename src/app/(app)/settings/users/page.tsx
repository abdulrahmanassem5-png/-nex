import { prisma } from "@/lib/db";
import Link from "next/link";
import { UserPlus, Shield, Key } from "lucide-react";

export default async function UsersManagementPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title text-gradient">إدارة المستخدمين</h2>
        <div className="header-actions">
          <Link href="/settings" className="btn-secondary">
            رجوع للإعدادات
          </Link>
          <Link href="/settings/users/new" className="btn-primary flex items-center gap-2">
            <UserPlus size={18} /> مستخدم جديد
          </Link>
        </div>
      </div>

      <div className="glass-panel p-6 stagger-1">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>الاسم</th>
                <th>اسم الدخول (البريد)</th>
                <th>الصلاحية</th>
                <th>الحالة</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id}>
                  <td className="font-bold">{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`badge ${user.role === 'ADMIN' ? 'badge-danger' : user.role === 'KEEPER' ? 'badge-success' : 'badge-info'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${user.isActive ? 'badge-success' : 'badge-neutral'}`}>
                      {user.isActive ? 'نشط' : 'موقوف'}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <Link href={`/settings/users/${user.id}/reset-password`} className="btn-icon warning" title="إعادة تعيين كلمة المرور">
                        <Key size={18} />
                      </Link>
                      <Link href={`/settings/users/${user.id}`} className="btn-icon info" title="تعديل الصلاحيات">
                        <Shield size={18} />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
              
              {users.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center p-6 text-muted">
                    لا يوجد مستخدمين مسجلين
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
