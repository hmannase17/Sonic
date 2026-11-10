import { useState } from "react";
import { useNavigate } from "react-router-dom";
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
  onRoomUpdated,  // these are only for additional flexibility
  onCopyInvite,
  onLeaveRoom,
  onOpenSettings,
}) {
  const [copied, setCopied] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const navigate = useNavigate();

  const handleCopy = async () => {
    try {
      if (onCopyInvite) {
        await onCopyInvite();
      } else {
        await navigator.clipboard.writeText(window.location.href);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);  // reset after 2 seconds
    } catch (err) {
      console.error("Unable to copy:", err);
    }
  };

  const handleLeave = async () => {
    if (onLeaveRoom) onLeaveRoom();
    else {
      try{
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/rooms/${roomId}/leave`, {
          method: "POST",
          credentials: "include"
        });

        const data = await res.json();

        if(!res.ok){
          throw new Error(data.message || "Unable to leave room.");
        }
        navigate("/home");
      } catch(error){
        console.log("User could not leave the room:", error);
      }
    }
  };

  const handleSettings = () => {
    if (onOpenSettings) onOpenSettings();
    else setIsSettingsOpen(true);
  };

  // this will be helpful in Popop(Modal)
  const handleRoomUpdated = (updatedRoom) => {
    if (onRoomUpdated) onRoomUpdated(updatedRoom);
    else if (setRoom) {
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
        <div className="header-brand">
          <img
            src="/img/logo-without-text.png"
            alt="Sonic Logo"
            className="header-logo"
          />
          <span className="header-title">Sonic</span>
        </div>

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

        <div className="header-actions">
          <button
            type="button"
            className={`header-action-btn ${copied ? "copied-btn" : ""}`}
            onClick={handleCopy}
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
            title="Leave room"
            aria-label="Leave room"
          >
            <span className="action-btn-icon">❯❯</span>
            <span className="action-btn-text">Leave</span>
          </button>
        </div>
      </header>

      {isHost && (
        <RoomSettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          roomId={roomId}
          onRoomUpdated={handleRoomUpdated}
        />
      )}
    </>
  );
}
