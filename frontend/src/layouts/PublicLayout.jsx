import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './PublicLayout.css';

function PublicLayout() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();

  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme');

    if (savedTheme) {
      return savedTheme;
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) =>
      currentTheme === 'dark' ? 'light' : 'dark'
    );
  };

  const handleLogout = () => {
  const confirmed = window.confirm(
    'هل أنت متأكد أنك تريد تسجيل الخروج؟'
  );

  if (!confirmed) return;

  logout();
  navigate('/', { replace: true });
};
  return (
    <div className="public-layout" dir="rtl">
      <header className="site-header">
        <div className="site-header-inner">
          <Link to="/" className="site-logo">
            دليلي
          </Link>

          <nav className="site-nav">
            <NavLink to="/" end>
              الرئيسية
            </NavLink>
            <NavLink to="/search">
              البحث
            </NavLink>
            <NavLink to="/providers">
              مقدمو الخدمات
            </NavLink>
            <NavLink to="/favorites">
              المفضلة
            </NavLink>

            {isAuthenticated ? (
              <>
                <NavLink to="/profile">
                  {user?.name ? `الملف الشخصي (${user.name})` : 'الملف الشخصي'}
                </NavLink>
                {isAdmin && (
                  <NavLink to="/admin/providers">
                    لوحة الإدارة
                  </NavLink>
                )}
                <button
                  type="button"
                  className="nav-logout-btn"
                  onClick={handleLogout}
                >
                  تسجيل الخروج
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login">
                  تسجيل الدخول
                </NavLink>
                <NavLink to="/register">
                  إنشاء حساب
                </NavLink>
              </>
            )}
          </nav>

          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark'
                ? 'التبديل إلى الوضع الفاتح'
                : 'التبديل إلى الوضع الداكن'
            }
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      <Outlet />

      <footer className="site-footer">
        <p>© 2026 دليلي. جميع الحقوق محفوظة.</p>
        <p>تطوير عمر هشام والفريق</p>
      </footer>
    </div>
  );
}

export default PublicLayout;
