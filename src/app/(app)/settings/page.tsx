import { prisma } from "@/lib/db";
import { Settings, Database, Shield } from "lucide-react";
import Link from "next/link";
import ApiKeyManager from "./ApiKeyManager";

export default async function SettingsPage() {
  const userCount = await prisma.user.count();
  const user = await prisma.user.findFirst();

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title text-gradient">الإعدادات</h2>
      </div>

      <div className="form-grid">
        <div className="glass-panel p-6 stagger-1">
          <div className="flex items-center gap-3 mb-4 border-b border-b pb-4">
            <Shield className="text-info" />
            <h3 className="font-bold text-lg">الحساب والصلاحيات</h3>
          </div>
          <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center p-3 bg-surface-hover rounded-lg border border-b">
              <div>
                <p className="font-bold">أدمن</p>
                <p className="text-sm text-muted">admin@makhzany.local</p>
              </div>
              <span className="badge badge-brand">ADMIN</span>
            </div>
            <div className="flex gap-4">
              <Link href="/settings/users" className="btn-primary" style={{ marginTop: 0 }}>
                إدارة المستخدمين
              </Link>
              <button className="btn-secondary" style={{ marginTop: 0 }}>تغيير كلمة المرور</button>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 stagger-2">
          <div className="flex items-center gap-3 mb-4 border-b border-b pb-4">
            <Database className="text-success" />
            <h3 className="font-bold text-lg">قاعدة البيانات</h3>
          </div>
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted">
              يتم حفظ قاعدة البيانات في المسار المخصص، وينصح بأخذ نسخة احتياطية بشكل دوري.
            </p>
            <div className="flex gap-4">
              <button className="btn-primary" style={{ marginTop: 0 }}>نسخ احتياطي الآن</button>
              <button className="btn-secondary text-danger border-danger hover:bg-surface-hover">مسح البيانات التجريبية</button>
            </div>
          </div>
        </div>

        <ApiKeyManager initialKey={user?.apiKey || null} />
      </div>
    </div>
  );
}
