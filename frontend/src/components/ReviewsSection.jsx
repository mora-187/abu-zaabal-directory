import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/useAuth';
import './ReviewsSection.css';

function getErrorMessage(err) {
  var status = err && err.status;
  if (status === 400) return 'البيانات غير صحيحة، تأكدي من التقييم والتعليق';
  if (status === 401) return 'يجب تسجيل الدخول أولاً';
  if (status === 403) return 'غير مسموح لك بتنفيذ هذا الإجراء';
  if (status === 404) return 'المقدم أو التقييم غير موجود';
  if (status === 409) return 'لقد قمت بتقييم هذا المقدم من قبل';
  if (status >= 500) return 'حدث خطأ في الخادم، حاول مرة أخرى لاحقاً';
  return 'تعذر الاتصال بالخادم، تأكد من الإنترنت';
}

function StarsDisplay({ value }) {
  var rounded = Math.round(value);
  return (
    <span className="stars" aria-label={value + ' من 5'}>
      {[1, 2, 3, 4, 5].map(function (n) {
        return (
          <span key={n} className={n <= rounded ? 'star on' : 'star'}>
            ★
          </span>
        );
      })}
    </span>
  );
}

function ReviewsSection({ providerId }) {
  var auth = useAuth();
  var user = auth.user;
  var isAuthenticated = auth.isAuthenticated;
  var isAdmin = auth.isAdmin;
  var authLoading = auth.loading;

  var currentUserId = user ? (user.id ? user.id : user._id) : null;

  var [reviews, setReviews] = useState([]);
  var [averageRating, setAverageRating] = useState(0);
  var [totalReviews, setTotalReviews] = useState(0);
  var [loading, setLoading] = useState(true);
  var [error, setError] = useState('');
  var [reloadKey, setReloadKey] = useState(0);

  var [rating, setRating] = useState(0);
  var [hover, setHover] = useState(0);
  var [comment, setComment] = useState('');
  var [submitting, setSubmitting] = useState(false);
  var [formError, setFormError] = useState('');
  var [success, setSuccess] = useState('');

  var [deletingId, setDeletingId] = useState(null);
  var [deleteError, setDeleteError] = useState('');

  useEffect(
    function () {
      var active = true;

      async function load() {
        try {
          var data = await apiRequest('/providers/' + providerId + '/reviews');
          if (!active) return;
          setReviews(data && Array.isArray(data.reviews) ? data.reviews : []);
          setAverageRating(
            data && typeof data.averageRating === 'number' ? data.averageRating : 0
          );
          setTotalReviews(
            data && typeof data.totalReviews === 'number' ? data.totalReviews : 0
          );
          setError('');
        } catch (err) {
          if (!active) return;
          setError(getErrorMessage(err));
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      load();

      return function () {
        active = false;
      };
    },
    [providerId, reloadKey]
  );

  function reloadReviews(showLoading) {
    if (showLoading) {
      setLoading(true);
      setError('');
    }
    setReloadKey(function (k) {
      return k + 1;
    });
  }

  var myReview = null;
  if (currentUserId) {
    for (var i = 0; i < reviews.length; i++) {
      var r = reviews[i];
      if (r.user && String(r.user._id) === String(currentUserId)) {
        myReview = r;
        break;
      }
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    setSuccess('');

    if (!(Number.isInteger(rating) && rating >= 1 && rating <= 5)) {
      setFormError('من فضلك اختار تقييم من 1 إلى 5 نجوم');
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest('/providers/' + providerId + '/reviews', {
        method: 'POST',
        auth: true,
        body: JSON.stringify({ rating: rating, comment: comment.trim() }),
      });
      setRating(0);
       setHover(0);
      setComment('');
      setSuccess('تم إضافة تقييمك بنجاح');
      reloadReviews(false);
    } catch (err) {
      setFormError(getErrorMessage(err));
      if (err && err.status === 409) {
        reloadReviews(false);
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(reviewId) {
    var ok = window.confirm('هل أنت متأكد من حذف هذا التقييم؟');
    if (!ok) return;

    setDeleteError('');
    setSuccess('');
    setDeletingId(reviewId);
    try {
      await apiRequest('/reviews/' + reviewId, {
        method: 'DELETE',
        auth: true,
      });
      setSuccess('تم حذف التقييم');
      reloadReviews(false);
    } catch (err) {
      setDeleteError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  }

  function canDelete(review) {
    if (isAdmin) return true;
    if (!currentUserId) return false;
    return Boolean(review.user && String(review.user._id) === String(currentUserId));
  }

  function renderForm() {
    if (authLoading) {
      return null;
    }

    if (!isAuthenticated) {
      return (
        <div className="review-notice">
          <span>سجّل دخولك لتتمكن من إضافة تقييم.</span>{' '}
          <Link to="/login" className="review-login-link">
            تسجيل الدخول
          </Link>
        </div>
      );
    }

    if (myReview) {
      return (
        <div className="review-notice">
          لقد قمت بتقييم هذا المقدم من قبل. يمكنك حذف تقييمك وإضافة تقييم جديد.
        </div>
      );
    }

    return (
      <form className="review-form" onSubmit={handleSubmit}>
        <div className="star-input" role="radiogroup" aria-label="التقييم">
          {[1, 2, 3, 4, 5].map(function (n) {
            return (
              <button
                key={n}
                type="button"
                className={n <= (hover ? hover : rating) ? 'star-btn on' : 'star-btn'}
                onClick={function () {
                  setRating(n);
                }}
                onMouseEnter={function () {
                  setHover(n);
                }}
                onMouseLeave={function () {
                  setHover(0);
                }}
                aria-label={n + ' نجوم'}
              >
                ★
              </button>
            );
          })}
        </div>

        <textarea
          className="review-textarea"
          placeholder="اكتب تعليقك (اختياري)"
          value={comment}
          maxLength={500}
          onChange={function (e) {
            setComment(e.target.value);
          }}
        />

        {formError && <div className="review-error">{formError}</div>}

        <button type="submit" className="review-submit" disabled={submitting}>
          {submitting ? 'جاري الإرسال...' : 'إرسال التقييم'}
        </button>
      </form>
    );
  }

  return (
    <section className="reviews-box">
      <h2 className="reviews-title">التقييمات</h2>

      {!loading && !error && (
        <div className="reviews-average">
          {totalReviews === 0 ? (
            <span className="average-count">لا توجد تقييمات بعد</span>
          ) : (
            <React.Fragment>
              <span className="average-number">{averageRating}</span>
              <StarsDisplay value={averageRating} />
              <span className="average-count">({totalReviews} تقييم)</span>
            </React.Fragment>
          )}
        </div>
      )}

      {renderForm()}

      {success && <div className="review-success">{success}</div>}
      {deleteError && <div className="review-error">{deleteError}</div>}

      {loading && <div className="reviews-state">جاري تحميل التقييمات...</div>}

      {!loading && error && (
        <div className="reviews-state reviews-state-error">
          <div>{error}</div>
          <button
            type="button"
            className="review-retry"
            onClick={function () {
              reloadReviews(true);
            }}
          >
            إعادة المحاولة
          </button>
        </div>
      )}
 {!loading && !error && reviews.length > 0 && (
        <ul className="reviews-list">
          {reviews.map(function (review) {
            return (
              <li key={review._id} className="review-item">
                <div className="review-head">
                  <strong>{review.user && review.user.name ? review.user.name : 'مستخدم'}</strong>
                  <StarsDisplay value={review.rating} />
                  {review.createdAt && (
                    <span className="review-date">
                      {new Date(review.createdAt).toLocaleDateString('ar-EG')}
                    </span>
                  )}
                  {canDelete(review) && (
                    <button
                      type="button"
                      className="review-delete"
                      onClick={function () {
                        handleDelete(review._id);
                      }}
                      disabled={deletingId === review._id}
                    >
                      {deletingId === review._id ? 'جاري الحذف...' : 'حذف'}
                    </button>
                  )}
                </div>
                {review.comment && <p className="review-comment">{review.comment}</p>}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default ReviewsSection;