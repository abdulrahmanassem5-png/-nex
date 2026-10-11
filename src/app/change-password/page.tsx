import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { getSession, login } from "@/lib/auth";

export default async function ChangePasswordPage(props: { searchParams: Promise<{ error?: string }> }) {
  const searchParams = await props.searchParams;
  const session = await getSession();

  if (!session) {
    redirect("/");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId }
  });

  if (!user || !user.mustChangePassword) {
    redirect("/dashboard");
  }

  async function handleSubmit(formData: FormData) {
    "use server";
    const password = formData.get("password") as string;
    const confirm = formData.get("confirm") as string;

    if (!password || password.length < 6) {
      redirect("/change-password?error=length");
    }

    if (password !== confirm) {
      redirect("/change-password?error=mismatch");
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.user.update({
      where: { id: session.userId },
      data: {
        passwordHash,
        mustChangePassword: false,
      }
    });

    redirect("/dashboard");
  }

  return (
    <main className="auth-container">
      <div className="glass-panel auth-card animate-in-bottom">
        <div className="mb-8">
          <h1 className="auth-title text-gradient">تغيير كلمة المرور</h1>
          <p className="auth-subtitle">يجب عليك تغيير كلمة المرور الافتراضية قبل الدخول للنظام</p>
        </div>

        {searchParams.error === "mismatch" && (
          <div className="alert alert-error mb-6">
            <span>كلمتا المرور غير متطابقتين</span>
          </div>
        )}
        {searchParams.error === "length" && (
          <div className="alert alert-error mb-6">
            <span>يجب أن تكون كلمة المرور 6 أحرف على الأقل</span>
          </div>
        )}

        <form action={handleSubmit} className="auth-form">
          <div className="input-group">
            <label htmlFor="password">كلمة المرور الجديدة</label>
            <input 
              id="password" 
              name="password" 
              type="password" 
              className="input-field"
              required
              minLength={6}
            />
          </div>
          
          <div className="input-group">
            <label htmlFor="confirm">تأكيد كلمة المرور</label>
            <input 
              id="confirm" 
              name="confirm" 
              type="password" 
              className="input-field"
              required
              minLength={6}
            />
          </div>

          <button 
            type="submit" 
            className="btn-primary"
          >
            حفظ والدخول
          </button>
        </form>
      </div>
    </main>
  );
}
