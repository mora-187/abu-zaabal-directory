import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import "./AuthPages.css";

export default function ProfilePage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading">
        <div className="auth-spinner" />
        <p>Loading profile...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const name = user.name || "User";
  const email = user.email || "Not available";
  const role = user.role || "user";

  return (
    <main className="profile-page">
      <section className="profile-card">
        <div className="profile-cover" />

        <div className="profile-avatar">
          {name.charAt(0).toUpperCase()}
        </div>

        <div className="profile-content">
          <h1>My Profile</h1>
          <p className="profile-subtitle">Your account information</p>

          <div className="profile-details">
            <div className="profile-item">
              <span>Full Name</span>
              <strong>{name}</strong>
            </div>

            <div className="profile-item">
              <span>Email Address</span>
              <strong>{email}</strong>
            </div>

            <div className="profile-item">
              <span>Account Role</span>
              <strong className="role-badge">{role}</strong>
            </div>
          </div>

          <Link className="profile-home" to="/">
            Back to Home
          </Link>
        </div>
      </section>
    </main>
  );
}

