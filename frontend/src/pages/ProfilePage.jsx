import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

export default function ProfilePage() {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading" dir="rtl">
        <div className="auth-spinner" />
        <p>جاري تحميل الملف الشخصي...</p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  const name = user.name || 'مستخدم';
  const email = user.email || 'غير متوفر';
  const role = user.role || 'user';

  return (
    <main className="profile-page" dir="rtl">
      <section className="profile-card">
        <div className="profile-cover" />

        <div className="profile-avatar">
          {name.charAt(0).toUpperCase()}
        </div>

        <div className="profile-content">
          <h1>الملف الشخصي</h1>
          <p className="profile-subtitle">بيانات حسابك في دليلي</p>

          <div className="profile-details">
            <div className="profile-item">
              <span>الاسم الكامل</span>
              <strong>{name}</strong>
            </div>

            <div className="profile-item">
              <span>البريد الإلكتروني</span>
              <strong>{email}</strong>
            </div>

            <div className="profile-item">
              <span>الصلاحية</span>
              <strong className="role-badge">{role}</strong>
            </div>
          </div>

          <Link className="profile-home" to="/">
            العودة إلى الرئيسية
          </Link>
        </div>
      </section>
    </main>
  );
}
