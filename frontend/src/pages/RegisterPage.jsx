import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, isAuthenticated, loading } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && isAuthenticated) {
    return <Navigate to="/profile" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedEmail || !password) {
      setError('من فضلك أدخل الاسم والبريد الإلكتروني وكلمة المرور');
      return;
    }

    if (password.length < 6) {
      setError('يجب ألا تقل كلمة المرور عن 6 أحرف');
      return;
    }

    try {
      setSubmitting(true);
      const result = await register(trimmedName, trimmedEmail, password);

      if (result?.token) {
        navigate('/profile', { replace: true });
      } else {
        navigate('/login', {
          replace: true,
          state: { registeredEmail: trimmedEmail },
        });
      }
    } catch (err) {
      setError(err.message || 'تعذر إنشاء الحساب، يرجى المحاولة مرة أخرى');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page" dir="rtl">
      <section className="auth-card">
        <div className="auth-brand">
          <span>دليلي</span>
        </div>

        <div className="auth-heading">
          <h1>إنشاء حساب جديد</h1>
          <p>سجّل حسابك للوصول إلى ملفك الشخصي في دليلي أبو زعبل</p>
        </div>

        {error && (
          <div className="auth-alert" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="register-name">الاسم</label>
          <input
            id="register-name"
            type="text"
            placeholder="أدخل اسمك"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={submitting}
            autoComplete="name"
            required
          />

          <label htmlFor="register-email">البريد الإلكتروني</label>
          <input
            id="register-email"
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={submitting}
            autoComplete="email"
            required
          />

          <label htmlFor="register-password">كلمة المرور</label>
          <input
            id="register-password"
            type="password"
            placeholder="6 أحرف على الأقل"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitting}
            minLength={6}
            autoComplete="new-password"
            required
          />

          <button type="submit" disabled={submitting || loading}>
            {submitting ? 'جاري إنشاء الحساب...' : 'إنشاء الحساب'}
          </button>
        </form>

        <p className="auth-footer">
          لديك حساب بالفعل؟ <Link to="/login">تسجيل الدخول</Link>
        </p>
      </section>
    </main>
  );
}
