import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requireAuthOnly = false }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="auth-loading" dir="rtl">
        <div className="auth-spinner" />
        <p>جاري التحقق من الحساب والصلاحيات...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!requireAuthOnly && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children || <Outlet />;
}
