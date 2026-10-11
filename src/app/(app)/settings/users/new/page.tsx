import Link from "next/link";
import { createUser } from "../actions";

export default function NewUserPage() {
  return (
    <div>
      <div className="page-header">
        <h2 className="page-title text-gradient">إضافة مستخدم جديد</h2>
        <div className="header-actions">
          <Link href="/settings/users" className="btn-secondary">
            إلغاء
          </Link>
        </div>
      </div>

      <form action={createUser} className="glass-panel p-6 stagger-1 max-w-2xl mx-auto">
        <div className="form-grid mb-6">
          <div className="input-group">
            <label htmlFor="name">الاسم الكامل</label>
            <input 
              id="name" 
              name="name" 
              type="text" 
              className="input-field"
              required 
            />
          </div>

          <div className="input-group">
            <label htmlFor="email">اسم الدخول (أو البريد)</label>
            <input 
              id="email" 
              name="email" 
              type="text" 
              className="input-field"
              required 
            />
          </div>
        </div>

        <div className="form-grid mb-8">
          <div className="input-group">
            <label htmlFor="password">كلمة المرور المؤقتة</label>
            <input 
              id="password" 
              name="password" 
              type="password" 
              className="input-field"
              defaultValue="123456"
              required 
              minLength={6}
            />
            <span className="text-sm text-muted">سيُطلب من المستخدم تغييرها عند تسجيل الدخول لأول مرة.</span>
          </div>

          <div className="input-group">
            <label htmlFor="role">الصلاحية</label>
            <select id="role" name="role" className="input-field" required>
              <option value="VIEWER">مشاهد (VIEWER)</option>
              <option value="KEEPER">أمين مخزن (KEEPER)</option>
              <option value="ADMIN">مدير نظام (ADMIN)</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-b">
          <button type="submit" className="btn-primary">
            إنشاء المستخدم
          </button>
        </div>
      </form>
    </div>
  );
}
