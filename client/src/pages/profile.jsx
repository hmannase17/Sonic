import Header from "../components/header";
import Footer from "../components/footer";

import "../styles/profile.css";

export default function Profile({
  globalUser,
  isLoggedIn,
  isNotificationOn,
  setIsNotificationOn,
  isFriendOn,
  setIsFriendOn,
}) {
  // Fallback if globalUser is null (shouldn't happen behind ProtectedRoutes)
  const user = globalUser || { username: "—", email: "—", bio: "", avatar: null };

  return (
    <div className="profile-page">
      <Header
        isLoggedIn={isLoggedIn ?? true}
        isNotificationOn={isNotificationOn ?? false}
        setIsNotificationOn={setIsNotificationOn ?? (() => {})}
        isFriendOn={isFriendOn ?? false}
        setIsFriendOn={setIsFriendOn ?? (() => {})}
      />

      <main className="profile-middle">

        {/* ── HERO BANNER ───────────────────────────────── */}
        <div className="profile-hero">
          <div className="profile-avatar-wrap">
            {user.avatar ? (
              <img src={user.avatar} alt="avatar" className="profile-avatar" />
            ) : (
              <div className="profile-avatar-placeholder">
                {user.username.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          <div className="profile-hero-info">
            <span className="profile-eyebrow">SONIC PROFILE</span>
            <h1 className="profile-username">@{user.username}</h1>
            <p className="profile-email">{user.email}</p>
            {user.bio && <p className="profile-bio">{user.bio}</p>}
          </div>
        </div>

        {/* ── CONTENT GRID ──────────────────────────────── */}
        <div className="profile-grid">

          {/* Stats card */}
          <div className="profile-card">
            <div className="profile-card-header">
              <span className="profile-card-eyebrow">ACTIVITY</span>
              <h2 className="profile-card-title">Your Stats</h2>
            </div>
            <div className="profile-stats">
              <div className="stat-item">
                <span className="stat-value">0</span>
                <span className="stat-label">Rooms Created</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">0</span>
                <span className="stat-label">Rooms Joined</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">0</span>
                <span className="stat-label">Songs Played</span>
              </div>
            </div>
          </div>

          {/* Friends card */}
          <div className="profile-card">
            <div className="profile-card-header">
              <span className="profile-card-eyebrow">SOCIAL</span>
              <h2 className="profile-card-title">Friends</h2>
            </div>
            <div className="profile-stats">
              <div className="stat-item">
                <span className="stat-value">0</span>
                <span className="stat-label">Friends</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">0</span>
                <span className="stat-label">Listening With</span>
              </div>
            </div>
            <div className="profile-friends-empty">
              <span className="profile-friends-icon">🎧</span>
              <p>No friends yet. Invite someone to listen together.</p>
            </div>
          </div>

          {/* Account details card */}
          <div className="profile-card profile-card--wide">
            <div className="profile-card-header">
              <span className="profile-card-eyebrow">ACCOUNT</span>
              <h2 className="profile-card-title">Details</h2>
            </div>
            <div className="profile-details-list">
              <div className="profile-detail-row">
                <span className="profile-detail-label">Username</span>
                <span className="profile-detail-value">@{user.username}</span>
              </div>
              <div className="profile-detail-row">
                <span className="profile-detail-label">Email</span>
                <span className="profile-detail-value">{user.email}</span>
              </div>
              <div className="profile-detail-row">
                <span className="profile-detail-label">Status</span>
                <span className="profile-detail-value profile-status profile-status--active">
                  <span className="live-pulse"></span>
                  Active
                </span>
              </div>
              <div className="profile-detail-row">
                <span className="profile-detail-label">Member Since</span>
                <span className="profile-detail-value">Nov 2026</span>
              </div>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
