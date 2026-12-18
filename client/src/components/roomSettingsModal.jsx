import { API_URL } from "../utils/api";
import { useState, useEffect } from "react";
import "../styles/roomSettingsModal.css";

const MAX_LIMIT = 50;
const PRESETS = [5, 10, 20, 50];

function getVibeLabel(count) {
  if (count <= 4) return "Duo / Hangout";
  if (count <= 12) return "Intimate Circle";
  if (count <= 25) return "Party Session";
  return "Crowd Broadcast";
}

export default function RoomSettingsModal({ isOpen, onClose, roomId, onRoomUpdated }) {
  const [description, setDescription] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [password, setPassword] = useState("");
  const [maxUsers, setMaxUsers] = useState(10);

  const [currentCount, setCurrentCount] = useState(1); 
  const [wasPrivate, setWasPrivate] = useState(false); 

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState(""); // room could not be loaded
  const [error, setError] = useState("");         // form mistake or save failure

  useEffect(() => {
    if (!isOpen) return;

    let ignore = false; // stops old requests from updating state after closing

    async function loadRoom() {
      setIsLoading(true);
      setLoadError("");
      setError("");

      try {
        const res = await fetch(`${API_URL}/api/rooms/${encodeURIComponent(roomId)}`, {
          method: "GET",
          credentials: "include"
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load room details.");
        if (ignore) return;

        const room = data.room;
        const count = room.participants.length;

        setCurrentCount(count);
        setDescription(room.description || "");
        setIsPrivate(Boolean(room.isPrivate));
        setWasPrivate(Boolean(room.isPrivate));
        setPassword("");
        // capacity can never start below the people already inside
        setMaxUsers(Math.max(Number(room.maxParticipants) || 10, count));
      } catch (err) {
        if (!ignore) setLoadError(err.message);
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    loadRoom();
    return () => { ignore = true; };
  }, [isOpen, roomId]);

  // close on Escape
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape" && isOpen && !isSaving) onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isSaving, onClose]);

  // Hooks must all run before this line, so this early return comes after them
  if (!isOpen) return null;

  function changeMaxUsers(value) {
    const num = Number(value);

    if (num < currentCount) {
      setError(`Capacity can't be lower than the ${currentCount} people currently in the room.`);
      setMaxUsers(currentCount);
      return;
    }

    setError("");
    setMaxUsers(Math.min(num, MAX_LIMIT));
  }

  // how far the slider is filled, as a percentage
  const range = MAX_LIMIT - currentCount || 1;
  const fillPercent = ((maxUsers - currentCount) / range) * 100;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (isPrivate && !wasPrivate && !password.trim()) {
      setError("Please set a password when switching to a private room.");
      return;
    }

    if (Number(maxUsers) < currentCount) {
      setError(`Capacity can't be lower than the ${currentCount} people currently in the room.`);
      return;
    }

    setIsSaving(true);

    try {
      const payload = {
        description: description.trim(),
        isPrivate,
        maxParticipants: Number(maxUsers),
      };

      if (isPrivate && password.trim()) {
        payload.password = password.trim();
      }

      const res = await fetch(`${API_URL}/api/rooms/${encodeURIComponent(roomId)}/update`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update room.");

      if (onRoomUpdated && data.room) onRoomUpdated(data.room);
      onClose();
    } catch (err) {
      setError(err.message || "Something went wrong while saving.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      className="settings-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSaving) onClose();
      }}
    >
      <div className="settings-modal-card" role="dialog" aria-modal="true">
        <button
          type="button"
          className="settings-modal-close"
          onClick={onClose}
          disabled={isSaving}
          title="Close settings"
        >
          ✕
        </button>

        <div className="modal-header">
          <span className="modal-eyebrow">Host Controls</span>
          <h2 className="modal-title">Room Settings</h2>
          <p className="modal-subtitle">Update room privacy, listener limits, and session info.</p>
        </div>

        {isLoading ? (
          <div className="modal-loading-state">
            <div className="modal-spinner" />
            <span>Loading room details...</span>
          </div>
        ) : loadError ? (
          <>
            <div className="settings-error-alert">⚠️ {loadError}</div>
            <div className="modal-actions-row">
              <button type="button" className="btn-modal-cancel" onClick={onClose}>
                Close
              </button>
            </div>
          </>
        ) : (
          <form className="settings-form" onSubmit={handleSubmit}>
            {error && <div className="settings-error-alert">⚠️ {error}</div>}

            <div className="settings-group">
              <label htmlFor="modal-room-id">
                <span>Room Name</span>
                <span className="locked-badge">🔒 Locked</span>
              </label>
              <input
                id="modal-room-id"
                type="text"
                value={roomId}
                disabled
                className="settings-input settings-input-locked"
              />
              <span className="settings-helper-text">
                The room name is permanent so invite links keep working.
              </span>
            </div>

            <div className="settings-group">
              <label>Room Privacy</label>
              <div className="privacy-toggle-grid">
                <button
                  type="button"
                  className={`privacy-toggle-btn ${!isPrivate ? "active" : ""}`}
                  onClick={() => setIsPrivate(false)}
                >
                  <span className="privacy-btn-icon">🌐</span>
                  <div className="privacy-btn-text">
                    <span className="privacy-btn-title">Public</span>
                    <span className="privacy-btn-sub">Anyone can discover & join</span>
                  </div>
                </button>

                <button
                  type="button"
                  className={`privacy-toggle-btn ${isPrivate ? "active" : ""}`}
                  onClick={() => setIsPrivate(true)}
                >
                  <span className="privacy-btn-icon">🔒</span>
                  <div className="privacy-btn-text">
                    <span className="privacy-btn-title">Private</span>
                    <span className="privacy-btn-sub">Passcode protected</span>
                  </div>
                </button>
              </div>
            </div>

            {isPrivate && (
              <div className="settings-group">
                <label htmlFor="modal-password">
                  <span>Room Passcode</span>
                  {!wasPrivate && <span className="required-star">* Required</span>}
                </label>
                <input
                  id="modal-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={wasPrivate ? "New passcode (leave blank to keep current)" : "Set a room passcode"}
                  className="settings-input"
                />
              </div>
            )}

            <div className="settings-group">
              <div className="slider-header-row">
                <label htmlFor="modal-max-users">Maximum Listeners</label>
                <div className="slider-meta-badges">
                  <span className="existing-count-chip">👤 In room now: {currentCount}</span>
                  <span className="listener-count-chip">👥 {maxUsers} Max</span>
                  <span className="vibe-tag-chip">{getVibeLabel(maxUsers)}</span>
                </div>
              </div>

              <input
                id="modal-max-users"
                type="range"
                min={currentCount}
                max={MAX_LIMIT}
                step="1"
                value={maxUsers}
                onChange={(e) => changeMaxUsers(e.target.value)}
                className="slider-range-bar"
                style={{
                  background: `linear-gradient(to right, #8b5cf6 ${fillPercent}%, rgba(255,255,255,0.1) ${fillPercent}%)`,
                }}
              />

              <div className="slider-presets-row">
                <span className="bound-label">Min: {currentCount}</span>
                <div className="preset-pills-wrap">
                  {PRESETS.map((num) => (
                    <button
                      key={num}
                      type="button"
                      disabled={num < currentCount}
                      className={`preset-pill-btn ${maxUsers === num ? "active" : ""}`}
                      onClick={() => changeMaxUsers(num)}
                    >
                      {num}
                    </button>
                  ))}
                </div>
                <span className="bound-label">{MAX_LIMIT} (Cap)</span>
              </div>

              <span className="settings-helper-text min-warning-text">
                You can't set the limit below the {currentCount} people currently in the room.
              </span>
            </div>

            <div className="settings-group">
              <label htmlFor="modal-description">
                <span>Room Description</span>
                <span className="optional-tag">(Optional)</span>
              </label>
              <textarea
                id="modal-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What's the vibe of this session?"
                rows="3"
                maxLength={200}
                className="settings-textarea"
              />
              <span className="settings-helper-text">{description.length}/200 characters</span>
            </div>

            <div className="modal-actions-row">
              <button type="button" className="btn-modal-cancel" onClick={onClose} disabled={isSaving}>
                Cancel
              </button>
              <button type="submit" className="btn-modal-save" disabled={isSaving}>
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}