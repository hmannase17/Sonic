import { useState } from "react";
import RoomSettingsModal from "./roomSettingsModal";
import "../styles/roomHeader.css";

export default function RoomHeader({
  roomId,
  description,
  roomType,
  host,
  isHost,
  participants,
  maxParticipants,
  roomData,
  setRoom,
  onRoomUpdated,
  onCopyInvite,
  onLeaveRoom,
  onOpenSettings,
}) {
  const [copied, setCopied] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [actionError, setActionError] = useState("");

  // Component-specific handler: Copy invite link
  const handleCopy = async () => {
    setActionError("");

    try {
      if (onCopyInvite) {
        await onCopyInvite();
      } else {
        const inviteUrl = new URL("/join-room", window.location.origin);
        inviteUrl.searchParams.set("roomId", roomId);
        await navigator.clipboard.writeText(inviteUrl.href);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Unable to copy:", err);
      setActionError("Could not copy the invite link. Please try again.");
    }
  };

  // Component-specific handler: Leave room navigation
  const handleLeave = async () => {
    setIsLeaving(true);
    setActionError("");

    try {
      await onLeaveRoom();
    } catch (err) {
      console.error("Unable to leave room:", err);
      setActionError("Could not leave the room. Please try again.");
    } finally {
      setIsLeaving(false);
    }
  };

  // Component-specific handler: Open settings modal
  const handleSettings = () => {
    if (onOpenSettings) {
      onOpenSettings();
    } else {
      setIsSettingsOpen(true);
    }
  };

  // Component-specific handler: Apply room updates to room state
  const handleRoomUpdated = (updatedRoom) => {
    if (onRoomUpdated) {
      onRoomUpdated(updatedRoom);
    } else if (setRoom) {
      setRoom((prev) => ({
        ...prev,
        ...updatedRoom,
        participants: updatedRoom.participants || prev.participants,
      }));
    }
  };

  return (
    <>
      <header className="room-header">
        {/* Left: Branding without Link */}
        <div className="header-brand">
          <img
            src="/img/logo-without-text.png"
            alt="Sonic Logo"
            className="header-logo"
          />
          <span className="header-title">Sonic</span>
        </div>

        {/* Middle: Room Information */}
        <div className="header-room-info">
          <div className="header-room-title">
            <h3>{roomId || "Sonic Room"}</h3>
            <span className="room-type">{roomType}</span>
          </div>

          {description && <p className="room-description">{description}</p>}

          <div className="header-room-meta">
            <span className="header-host-name">
              <strong>{host}</strong>
            </span>
            <span className="header-listener-count">
              {participants}/{maxParticipants} listeners
            </span>
          </div>
        </div>

        {/* Right: Minimal Expanding Icon Buttons */}
        <div className="header-actions">
          <button
            type="button"
            className={`header-action-btn ${copied ? "copied-btn" : ""}`}
            onClick={handleCopy}
            disabled={!roomId}
            title={copied ? "Link copied!" : "Copy room link"}
            aria-label={copied ? "Link copied" : "Copy room link"}
          >
            <span className="action-btn-icon">{copied ? "✓" : "🔗"}</span>
            <span className="action-btn-text">
              {copied ? "Copied" : "Copy Link"}
            </span>
          </button>

          {isHost && (
            <button
              type="button"
              className="header-action-btn settings-btn"
              onClick={handleSettings}
              title="Room settings"
              aria-label="Room settings"
            >
              <span className="action-btn-icon">⚙️</span>
              <span className="action-btn-text">Settings</span>
            </button>
          )}

          <button
            type="button"
            className="header-action-btn leave-room-btn"
            onClick={handleLeave}
            disabled={!roomId || isLeaving}
            title="Leave room"
            aria-label="Leave room"
          >
            <span className="action-btn-icon">❯❯</span>
            <span className="action-btn-text">Leave</span>
          </button>
        </div>
      </header>

      {actionError && <p role="alert">{actionError}</p>}

      {/* Host Settings Modal */}
      {isHost && (
        <RoomSettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          roomId={roomId}
          initialRoomData={roomData}
          existingParticipantsCount={participants || roomData?.participants?.length || 1}
          onRoomUpdated={handleRoomUpdated}
        />
      )}
    </>
  );
}
