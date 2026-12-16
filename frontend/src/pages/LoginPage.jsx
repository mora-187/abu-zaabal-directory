import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './LoginPage.css';

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, user, isAuthenticated, isAdmin, loading: authLoading } = useAuth();

  const [email, setEmail] = useState(location.state?.registeredEmail || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

  useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      if (isAdmin) {
        navigate('/admin/providers', { replace: true });
      } else {
        navigate(location.state?.from?.pathname || '/profile', { replace: true });
      }
    }
  }, [authLoading, isAuthenticated, user, isAdmin, location.state, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('من فضلك أدخل البريد الإلكتروني وكلمة المرور');
      return;
    }

    try {
      setSubmitting(true);
      const loggedInUser = await login(email.trim(), password);

      if (loggedInUser?.role === 'admin') {
        navigate('/admin/providers', { replace: true });
      } else {
        navigate(location.state?.from?.pathname || '/profile', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'فشل تسجيل الدخول');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page" dir="rtl">
      <button
        type="button"
        className="login-theme-toggle"
        onClick={toggleTheme}
        aria-label={
          theme === 'dark'
            ? 'التبديل إلى الوضع الفاتح'
            : 'التبديل إلى الوضع الداكن'
        }
      >
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>

      <div className="login-card">
        <h1>تسجيل الدخول</h1>
        <p className="login-subtitle">
          دليلي أبو زعبل
        </p>

        {error && (
          <div className="login-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="login-field">
            <label htmlFor="email">البريد الإلكتروني</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
              autoComplete="username"
            />
          </div>

          <div className="login-field">
            <label htmlFor="password">كلمة المرور</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
              autoComplete="current-password"
            />
          </div>

          <button
            className="login-button"
            type="submit"
            disabled={submitting}
          >
            {submitting ? 'جاري تسجيل الدخول...' : 'دخول'}
          </button>
        </form>

        <p className="login-register-link">
          ليس لديك حساب؟ <Link to="/register">إنشاء حساب</Link>
        </p>

        <Link to="/" className="login-back">
          العودة إلى الصفحة الرئيسية
        </Link>
      </div>
    </div>
  );
}

export default LoginPage;
