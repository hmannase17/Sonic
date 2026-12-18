import { API_URL } from "../utils/api";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/header";
import Footer from "../components/footer";
import Animation from "../components/animation";
import Container from "../components/container";

import "../styles/create-room.css";

function getVibeLabel(count) {
  const num = Number(count);
  if (num <= 4) return "Duo / Hangout";
  if (num <= 12) return "Intimate Circle";
  if (num <= 25) return "Party Session";
  return "Crowd Broadcast";
}

export default function CreateRoom({ isLoggedIn, isNotificationOn, setIsNotificationOn, isFriendOn, setIsFriendOn,}) {
  const navigate = useNavigate();
  const isPanelOpen = isNotificationOn || isFriendOn;

  const [formData, setFormData] = useState({
    roomId: "",
    roomType: "public",
    maxUsers: 10,
    password: "",
    description: "",
  });

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({...prev, [name]: value}));
    if (error) setError("");
  }

  function handleTypeSelect(type) {
    setFormData((prev) => ({...prev, roomType: type}));
  }

  async function handleSubmit(e) {
      e.preventDefault();

      if (!formData.roomId.trim()) {
        setError("Please enter a room name.");
        return;
      }
      if (formData.roomId.trim().length < 4) {
        setError("Room name must be at least 4 characters.");
        return;
      }
      if (formData.roomType === "private" && !formData.password.trim()) {
        setError("Please set a password for your private room.");
        return;
      }

      setIsSubmitting(true);
      setError("");

      try {
            const res = await fetch(`${API_URL}/api/rooms`, {
              method: "POST",
              headers: {
                  "Content-Type": "application/json",
              },
              credentials: "include",
              body: JSON.stringify({
                  roomId: formData.roomId.trim(),
                  description: formData.description.trim(),
                  isPrivate: formData.roomType === "private",
                  password: formData.roomType === "private" ? formData.password : undefined,
                  maxParticipants: Number(formData.maxUsers),
              }),
          });

          const data = await res.json();

          if (!res.ok) {
            throw new Error(data.message || "Could not create room.");
          }
          if (!data.room?.roomId) {
            throw new Error("Invalid response from server.");
          }

          navigate(`/room/${encodeURIComponent(data.room.roomId)}`);  // to remove spaces and all
      } 
      catch (err) {
          setError(err.message || "Something went wrong.");
      } 
      finally {
          setIsSubmitting(false);
      }
  }

  function handleCancel() {navigate("/home");}

  return (
    <div className="create-room-page">
      <Header
        isLoggedIn={isLoggedIn}
        isNotificationOn={isNotificationOn}
        setIsNotificationOn={setIsNotificationOn}
        isFriendOn={isFriendOn}
        setIsFriendOn={setIsFriendOn}
      />

      <main className={`create-room-middle ${isPanelOpen ? "side-open" : ""}`}>
        <div className="create-room-content">
          <div className="create-room-banner">
            <Animation />
          </div>

          <div className="create-room-grid">
            {/* Visual Showcase Card */}
            <div className="create-room-showcase">
              <div className="showcase-card">
                <div className="showcase-img-container">
                  <img
                    src="/img/create-room.png"
                    alt="Create Room Artwork"
                    className="showcase-img"
                  />
                  <div className="showcase-badge">
                    <span className="live-pulse"></span>
                    <span>In-Sync Audio</span>
                  </div>
                </div>

                <div className="showcase-details">
                  <div className="showcase-header">
                    <span className="showcase-type-tag">
                      {formData.roomType === "private" ? "🔒 Private Room" : "🌐 Public Room"}
                    </span>
                    <span className="showcase-listeners-tag">
                      👥 Up to {formData.maxUsers} listeners
                    </span>
                  </div>

                  <h3 className="showcase-title">
                    {formData.roomId.trim() ? formData.roomId : "Untitled Room"}
                  </h3>

                  <p className="showcase-desc">
                    {formData.description.trim()
                      ? formData.description
                      : "Music sounds better together. Start a room and share it with your friends."}
                  </p>

                  <div className="showcase-sync-indicator">
                    <div className="soundwave-bar bar-1"></div>
                    <div className="soundwave-bar bar-2"></div>
                    <div className="soundwave-bar bar-3"></div>
                    <div className="soundwave-bar bar-4"></div>
                    <div className="soundwave-bar bar-5"></div>
                    <span className="sync-text">Real-time device sync ready</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Room Creation Form */}
            <div className="create-room-form-section">
              <form className="create-room-card" onSubmit={handleSubmit}>
                <div className="form-header">
                  <span className="form-eyebrow">HOST A SESSION</span>
                  <h1 className="form-title">Create Room</h1>
                  <p className="form-subtitle">
                    Set up your synchronized listening room and invite your friends.
                  </p>
                </div>

                {error && <div className="form-error-alert">{error}</div>}

                <div className="form-group">
                  <label htmlFor="room-name">
                    Room Name <span className="required-star">*</span>
                  </label>
                  <input
                    type="text"
                    id="room-name"
                    name="roomId"
                    value={formData.roomId}
                    onChange={handleChange}
                    placeholder="e.g., Late Night Lo-Fi"
                    maxLength={30}
                    autoComplete="off"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Room Privacy</label>
                  <div className="room-type-toggle">
                    <button
                      type="button"
                      className={`type-toggle-btn ${formData.roomType === "public" ? "active" : ""}`}
                      onClick={() => handleTypeSelect("public")}
                    >
                      <span className="toggle-icon">🌐</span>
                      <div className="toggle-text">
                        <span className="toggle-label">Public</span>
                        <span className="toggle-hint">Anyone can discover & join</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      className={`type-toggle-btn ${formData.roomType === "private" ? "active" : ""}`}
                      onClick={() => handleTypeSelect("private")}
                    >
                      <span className="toggle-icon">🔒</span>
                      <div className="toggle-text">
                        <span className="toggle-label">Private</span>
                        <span className="toggle-hint">Password protected</span>
                      </div>
                    </button>
                  </div>
                </div>

                {formData.roomType === "private" && (
                  <div className="form-group slide-in">
                    <label htmlFor="room-password">
                      Room Password <span className="required-star">*</span>
                    </label>
                    <input
                      type="password"
                      id="room-password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Enter a room passcode"
                      required={formData.roomType === "private"}
                    />
                    <span className="form-helper-text">
                      Share this passcode with friends you want to invite.
                    </span>
                  </div>
                )}

                <div className="form-group">
                  <div className="slider-header">
                    <label htmlFor="max-users">Maximum Participants</label>
                    <div className="slider-counter">
                      <span className="slider-count-badge">👥 {formData.maxUsers} Listeners</span>
                      <span className="slider-vibe-tag">{getVibeLabel(formData.maxUsers)}</span>
                    </div>
                  </div>

                  <div className="slider-wrapper">
                    <input
                      type="range"
                      id="max-users"
                      name="maxUsers"
                      min="2"
                      max="50"
                      step="1"
                      value={formData.maxUsers}
                      onChange={handleChange}
                      className="participants-slider"
                      style={{
                        "--slider-fill": `${((Number(formData.maxUsers) - 2) / (50 - 2)) * 100}%`
                      }}
                    />

                    <div className="slider-scale-labels">
                      <span className="scale-bound">2</span>
                      <div className="slider-presets">
                        {[5, 10, 20, 50].map((num) => (
                          <button
                            key={num}
                            type="button"
                            className={`slider-preset-btn ${Number(formData.maxUsers) === num ? "active" : ""}`}
                            onClick={() => {
                              setFormData((prev) => ({ ...prev, maxUsers: num }));
                            }}
                          >
                            {num}
                          </button>
                        ))}
                      </div>
                      <span className="scale-bound">50 (Cap)</span>
                    </div>
                  </div>
                  <span className="form-helper-text">
                    Capped at 50 to maintain exact real-time playback synchronization.
                  </span>
                </div>

                <div className="form-group">
                  <label htmlFor="description">
                    Description <span className="optional-tag">(Optional)</span>
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="What's the vibe of this session?"
                    rows="3"
                    maxLength={200}
                  />
                </div>

                <div className="form-actions">
                  <button
                    type="submit"
                    className="btn-create-room"
                    disabled={isSubmitting}
                  >
                    <span>{isSubmitting ? "Creating Room..." : "Create Room"}</span>
                    <span className="btn-icon">➔</span>
                  </button>

                  <button
                    type="button"
                    className="btn-cancel"
                    onClick={handleCancel}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {isPanelOpen && (
          <div className="hidden-container">
            <Container
              isNotificationOn={isNotificationOn}
              isFriendOn={isFriendOn}
            />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
