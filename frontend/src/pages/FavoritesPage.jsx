import { Link } from 'react-router-dom';
import { useFavorites } from '../context/useFavorites';
import ProviderCard from '../components/ProviderCard';
import './ProvidersPage.css';

export default function FavoritesPage() {
  const {
    favorites,
    loading,
    error,
    isAuthenticated,
    reloadFavorites,
  } = useFavorites();

  if (loading) {
    return (
      <div className="page-container">
        <div className="state-message">
          جاري تحميل المفضلة...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="providers-page-container">
        <div className="providers-page-header">
          <h1>المفضلة</h1>
          <p>مقدمو الخدمات الذين قمت بحفظهم</p>
        </div>

        <div className="state-message">
          <p>
            سجل دخولك لتتمكن من حفظ مقدمي الخدمات
            والوصول إلى المفضلة الخاصة بك.
          </p>

          <Link
            to="/login"
            className="btn-custom btn-details"
          >
            تسجيل الدخول
          </Link>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="state-error" role="alert">
          <p>{error}</p>

          <button
            type="button"
            className="btn-custom btn-details"
            onClick={reloadFavorites}
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="providers-page-container">
      <div className="providers-page-header">
        <h1>المفضلة</h1>
        <p>مقدمو الخدمات الذين قمت بحفظهم</p>
      </div>

      {favorites.length === 0 ? (
        <div className="state-message">
          لا يوجد مقدمو خدمات في المفضلة حتى الآن.
        </div>
      ) : (
        <div className="providers-grid">
          {favorites.map((provider) => (
            <ProviderCard
              key={provider._id}
              provider={provider}
            />
          ))}
        </div>
      )}
    </div>
  );
}