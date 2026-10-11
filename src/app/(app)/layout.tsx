"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Box, ShoppingCart, Users, ArrowRightLeft, Settings, LogOut, Bot, Package, Search, Globe, ChevronDown, ToggleLeft } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

const NAV_KEYS = [
  { href: "/dashboard", key: "dashboard", icon: LayoutDashboard },
  { href: "/ai", key: "ai", icon: Bot },
  { href: "/sales", key: "sales", icon: ShoppingCart },
  { href: "/customers", key: "customers", icon: Users },
  { href: "/products", key: "products", icon: Box },
  { href: "/movements", key: "movements", icon: ArrowRightLeft },
  { href: "/purchases", key: "purchases", icon: ShoppingCart },
  { href: "/suppliers", key: "suppliers", icon: Users },
  { href: "/reports", key: "reports", icon: LayoutDashboard },
  { href: "/audit", key: "audit", icon: LayoutDashboard },
  { href: "/settings", key: "settings", icon: Settings },
] as const;

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { lang, toggleLang, t } = useLanguage();
  const [theme, setTheme] = useState('dark');
  const [profileOpen, setProfileOpen] = useState(false);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="glass-panel sidebar">
        <div>
          <div className="sidebar-header" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2.5rem 1rem 1rem' }}>
            <div style={{ width: 72, height: 72, background: 'linear-gradient(145deg, hsla(var(--hue-primary) 90% 70% / 0.15), hsla(var(--hue-accent) 90% 70% / 0.1))', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', boxShadow: 'var(--shadow-glow)', border: '1px solid var(--border)' }}>
              <Package size={44} strokeWidth={1.5} style={{ color: 'var(--primary)', filter: 'drop-shadow(0 0 10px hsla(var(--hue-accent) 90% 60% / 0.5))' }} />
            </div>
            <h2 className="sidebar-title" style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.5px' }}>مخزني</h2>
          </div>
          <nav className="sidebar-nav">
            {NAV_KEYS.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              const label = t.nav[link.key];
              return (
                <Link 
                  key={link.href} 
                  href={link.href}
                  className={`nav-item ${isActive ? "active" : ""}`}
                >
                  <Icon size={20} />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
        
        <div className="sidebar-footer">
          <form action="/api/auth/logout" method="POST">
            <button className="logout-btn">
              <LogOut size={20} />
              <span>{t.topbar.logout}</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content animate-fade">
        <header className="glass-panel topbar" style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 1.5rem', border: 'none', background: 'transparent' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ position: 'relative' }}>
              <div 
                className="user-profile" 
                style={{ background: 'transparent', border: 'none', padding: 0, cursor: 'pointer' }}
                onClick={() => setProfileOpen(!profileOpen)}
              >
                <img src="https://i.pravatar.cc/150?img=11" alt="User" style={{ width: 36, height: 36, borderRadius: '50%' }} />
                <ChevronDown size={16} className="text-muted" style={{ transform: profileOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
              </div>

              {profileOpen && (
                <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: '0.75rem', background: 'var(--surface-strong)', border: '1px solid var(--border)', borderRadius: '12px', padding: '0.5rem', minWidth: '180px', boxShadow: 'var(--shadow-lg)', zIndex: 50, backdropFilter: 'blur(10px)' }}>
                  <div style={{ padding: '0.5rem 0.5rem 0.75rem', borderBottom: '1px solid var(--border)', marginBottom: '0.5rem' }}>
                    <div style={{ fontWeight: 600, color: 'var(--text)' }}>{t.topbar.admin}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>admin@makhzany.local</div>
                  </div>
                  <Link href="/settings" style={{ display: 'block', padding: '0.5rem', color: 'var(--text)', textDecoration: 'none', borderRadius: '6px' }}>{t.nav.settings}</Link>
                  <form action="/api/auth/logout" method="POST" style={{ margin: 0 }}>
                    <button type="submit" style={{ width: '100%', textAlign: 'right', padding: '0.5rem', color: 'var(--danger)', background: 'transparent', border: 'none', cursor: 'pointer', borderRadius: '6px', marginTop: '0.25rem' }}>{t.topbar.logout}</button>
                  </form>
                </div>
              )}
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ccc' }}>
              <div 
                onClick={toggleTheme}
                style={{ width: 44, height: 24, background: 'rgba(255,255,255,0.1)', borderRadius: 99, position: 'relative', cursor: 'pointer', transition: 'background 0.3s' }}
              >
                <div style={{ 
                  position: 'absolute', 
                  left: theme === 'dark' ? 4 : 24, 
                  top: 4, 
                  width: 16, 
                  height: 16, 
                  borderRadius: '50%', 
                  background: theme === 'dark' ? '#06b6d4' : '#8b5cf6', 
                  boxShadow: theme === 'dark' ? '0 0 8px rgba(6, 182, 212, 0.8)' : '0 0 8px rgba(139, 92, 246, 0.8)',
                  transition: 'left 0.3s ease, background 0.3s, box-shadow 0.3s' 
                }}></div>
              </div>
            </div>

            <div 
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', cursor: 'pointer' }}
              onClick={toggleLang}
            >
              <Globe size={18} />
              <span className="font-num text-sm">{lang === 'ar' ? 'EN' : 'AR'}</span>
            </div>
          </div>

          <div style={{ position: 'relative', width: '300px' }}>
            <Search size={18} style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder={t.topbar.search} 
              style={{ width: '100%', background: 'var(--surface-sunken)', border: '1px solid var(--border)', borderRadius: 12, padding: '0.6rem 2.5rem 0.6rem 1rem', color: 'var(--text)', outline: 'none' }} 
            />
            <div style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ fontSize: '0.7rem', padding: '2px 4px', border: '1px solid var(--border)', borderRadius: 4 }}>||||</span>
            </div>
          </div>
        </header>

        <div>
          {children}
        </div>
      </main>
    </div>
  );
}
