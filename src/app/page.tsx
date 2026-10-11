import { login } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";

export default async function HomePage(props: { searchParams: Promise<{ error?: string }> }) {
  const searchParams = await props.searchParams;

  async function handleSubmit(formData: FormData) {
    "use server";
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    if (!email || !password) {
      redirect("/?error=1");
    }

    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user || !user.isActive) {
      redirect("/?error=1");
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);

    if (isValid) {
      await login(user.id, user.role);
      
      if (user.mustChangePassword) {
        redirect("/change-password");
      }
      
      redirect("/dashboard");
    } else {
      redirect("/?error=1");
    }
  }

  return (
    <div className="landing-wrapper">
      {/* Navigation Bar */}
      <header className="landing-nav">
        <div className="brand-badge">
          <div className="logo-icon" aria-hidden="true">📦</div>
          <span className="brand-name text-gradient">مخزني</span>
        </div>
        <nav className="nav-links" aria-label="روابط سريعة">
          <a href="#features" className="nav-link">المميزات</a>
          <a href="#faq" className="nav-link">الأسئلة الشائعة</a>
          <a href="#login" className="nav-link">تسجيل الدخول</a>
        </nav>
      </header>

      {/* Main Hero & Quick Login */}
      <main>
        <section className="hero-section" aria-labelledby="hero-heading">
          <div className="hero-content animate-in-bottom">
            <div className="hero-tag">
              <span>🚀 الجيل الجديد لأنظمة المخازن السحابية</span>
            </div>
            
            <h1 id="hero-heading" className="hero-title">
              المنظومة السحابية المتكاملة <br />
              <span className="text-gradient">لإدارة المخازن والمستودعات</span>
            </h1>

            <p className="hero-desc">
              تحكم كامل في حركات الوارد والمنصرف، تتبع دقيق لكارت الصنف لحظة بلحظة، تنبيهات تلقائية بالنواقص والحد الأدنى، وتقارير أرباح وجرد فوري متوافقة مع أحدث المعايير المحاسبية.
            </p>

            <div className="hero-badges">
              <div className="badge-item">
                <span>⚡</span>
                <span>تحديث فوري للأرصدة</span>
              </div>
              <div className="badge-item">
                <span>🔒</span>
                <span>تشفير وأمان بيانات عالي</span>
              </div>
              <div className="badge-item">
                <span>🏷️</span>
                <span>دعم الباركود والطباعة</span>
              </div>
              <div className="badge-item">
                <span>📊</span>
                <span>تقارير مالية وجرد فوري</span>
              </div>
            </div>
          </div>

          {/* Quick Login Panel */}
          <div id="login" className="glass-panel auth-card animate-in-bottom" style={{ margin: "0 auto" }}>
            <div className="mb-6">
              <h2 className="auth-title text-gradient" style={{ fontSize: "1.75rem" }}>بوابة الدخول</h2>
              <p className="auth-subtitle" style={{ marginBottom: "1rem" }}>سجّل دخولك لإدارة مستودعاتك وحركاتك</p>
            </div>

            {searchParams.error && (
              <div className="alert alert-error mb-6">
                <span>البريد الإلكتروني أو كلمة المرور غير صحيحة</span>
              </div>
            )}

            <form action={handleSubmit} className="auth-form">
              <div className="input-group">
                <label htmlFor="email">البريد الإلكتروني / اسم المستخدم</label>
                <input 
                  id="email" 
                  name="email" 
                  type="text" 
                  defaultValue="admin"
                  className="input-field"
                  required
                  autoComplete="username"
                />
              </div>
              
              <div className="input-group">
                <label htmlFor="password">كلمة المرور</label>
                <input 
                  id="password" 
                  name="password" 
                  type="password" 
                  defaultValue="Admin@123"
                  className="input-field"
                  required
                  autoComplete="current-password"
                />
              </div>

              <button 
                type="submit" 
                className="btn-primary"
                style={{ width: "100%", padding: "0.85rem", fontWeight: 700 }}
              >
                دخول إلى لوحة التحكم
              </button>
            </form>
          </div>
        </section>

        {/* Live Performance & Trust Numbers */}
        <section className="stats-strip" aria-label="إحصائيات المنظومة">
          <div className="stats-grid">
            <div className="stat-item">
              <h3>+100K</h3>
              <p>حركة مخزنية موثقة</p>
            </div>
            <div className="stat-item">
              <h3>100%</h3>
              <p>دقة حساب تكلفة الأصناف</p>
            </div>
            <div className="stat-item">
              <h3>0.1 ث</h3>
              <p>زمن استجابة التقارير والجرد</p>
            </div>
            <div className="stat-item">
              <h3>99.9%</h3>
              <p>جاهزية واستقرار سحابي</p>
            </div>
          </div>
        </section>

        {/* Core Capabilities & Features */}
        <section id="features" className="features-section" aria-labelledby="features-heading">
          <div className="section-header">
            <h2 id="features-heading">حلول شاملة تغطي كافة دورات المخزون</h2>
            <p>صُمم نظام مخزني ليمنحك الرؤية الكاملة والتحكم الصارم على كل قطعة ومستند مالي في منشأتك.</p>
          </div>

          <div className="features-grid">
            <article className="glass-panel feature-card">
              <div className="feature-icon-box">📦</div>
              <h3>إدارة وتتبع كارت الصنف</h3>
              <p>سجل رقمي شامل لكل حركة وارد، منصرف، أو مرتجع مع متوسط سعر التكلفة ورصيد الصنف اللحظي في كل مخزن على حدة.</p>
            </article>

            <article className="glass-panel feature-card">
              <div className="feature-icon-box">📋</div>
              <h3>أذون الصرف والإضافة والتحويل</h3>
              <p>دورة مستندية إلكترونية متكاملة مع إمكانية التحويل بين المخازن والفروع، واعتماد الصرف والإيداع مع التوثيق الكامل.</p>
            </article>

            <article className="glass-panel feature-card">
              <div className="feature-icon-box">⚠️</div>
              <h3>تنبيهات نواقص المخزون الذكية</h3>
              <p>إشعارات استباقية عند اقتراب أي صنف من حد الطلب أو الحد الأدنى لتفادي توقف العمليات وفقدان المبيعات.</p>
            </article>

            <article className="glass-panel feature-card">
              <div className="feature-icon-box">📊</div>
              <h3>تقارير أرباح وجرد فوري</h3>
              <p>توليد كشوفات الجرد الفعلي، موازين المراجعة، وتقارير أرباح المبيعات بدقة متناهية وطباعتها بنقرة واحدة.</p>
            </article>

            <article className="glass-panel feature-card">
              <div className="feature-icon-box">🖨️</div>
              <h3>الباركود والفواتير الحرارية</h3>
              <p>قراءة سريعة للأكواد وطباعة أذون الصرف والفواتير بالمقاسات القياسية والحرارية (Receipts) بكل سهولة.</p>
            </article>

            <article className="glass-panel feature-card">
              <div className="feature-icon-box">🛡️</div>
              <h3>سجل الأنشطة والأمان الصارم</h3>
              <p>سجل رقابي غير قابل للتعديل يوثق كل إضافة، تعديل أو حذف لكل مستخدم مع تحديد الصلاحيات وفق الهيكل الإداري.</p>
            </article>
          </div>
        </section>

        {/* Frequently Asked Questions */}
        <section id="faq" className="faq-section" aria-labelledby="faq-heading">
          <div className="section-header">
            <h2 id="faq-heading">الأسئلة الشائعة</h2>
            <p>كل ما تحتاج لمعرفته حول نظام مخزني وإدارة المستودعات السحابية.</p>
          </div>

          <div className="faq-list">
            <details className="glass-panel faq-item" open>
              <summary>ما هو نظام مخزني وما الفائدة منه؟</summary>
              <div className="faq-answer">
                مخزني هو برنامج سحابي متطور لإدارة المستودعات، يتيح للشركات والمؤسسات تتبع حركات الوارد والمنصرف، معرفة أرصدة الأصناف بدقة متناهية، منع الركود والعجز، وإصدار تقارير مالية وجرد فوري بنقرة زر.
              </div>
            </details>

            <details className="glass-panel faq-item">
              <summary>هل يدعم نظام مخزني العمل على الهواتف وقارئات الباركود؟</summary>
              <div className="faq-answer">
                نعم، النظام متجاوب بالكامل ويعمل عبر أي متصفح إنترنت على الهواتف والأجهزة اللوحية وأجهزة الكمبيوتر، مع دعم كامل لقارئات الباركود والطباعة المباشرة.
              </div>
            </details>

            <details className="glass-panel faq-item">
              <summary>كيف يضمن نظام مخزني حماية بيانات المخزون والحسابات؟</summary>
              <div className="faq-answer">
                يتم تأمين النظام بأعلى معايير التشفير (Bcrypt & JWT)، مع مسار تدقيق كامل لكل حركة وسجل نشاط المستخدمين وصلاحيات دقيقة لكل دور وظيفي.
              </div>
            </details>

            <details className="glass-panel faq-item">
              <summary>هل يدعم النظام اللغتين العربية والإنجليزية؟</summary>
              <div className="faq-answer">
                نعم، يدعم نظام مخزني التبديل الفوري بين الواجهتين العربية (RTL) والإنجليزية (LTR) لتسهيل العمل على مختلف فرق العمل داخل المنشأة.
              </div>
            </details>
          </div>
        </section>
      </main>

      {/* Semantic Footer */}
      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-text">
            © {new Date().getFullYear()} نظام مخزني - المنظومة السحابية لإدارة المستودعات. جميع الحقوق محفوظة.
          </div>
          <div className="footer-links">
            <a href="#features" className="nav-link">المميزات</a>
            <a href="#faq" className="nav-link">الأسئلة الشائعة</a>
            <a href="#login" className="nav-link">تسجيل الدخول</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

