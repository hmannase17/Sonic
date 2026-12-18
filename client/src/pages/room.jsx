import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { API_URL } from "../utils/api";
import useRoomSocket from "../utils/useRoomSocket";

import RoomHeader from "../components/roomHeader";
import Library from "../components/library";
import People from "../components/people";
import MusicPlayer from "../components/musicPlayer";

import "../styles/room.css";

export default function Room({ globalUser }) {
  const [room, setRoom] = useState({
    roomId: "",
    roomName: "",
    description: "",
    hostUsername: "",
    isPrivate: false,
    maxParticipants: 10,
    participants: [],
    playback: {
      currentSongId: null,
      isPlaying: false,
      currentTime: 0,
    },
    queue: [],
  });

  const [tracks, setTracks] = useState([]);
  const [roomError, setRoomError] = useState("");

  const [isHeaderOpen, setIsHeaderOpen] = useState(true);
  const [isLibraryOpen, setIsLibraryOpen] = useState(true);
  const [isPeopleOpen, setIsPeopleOpen] = useState(true);
  const [isPlayerExpanded, setIsPlayerExpanded] = useState(false);

  const navigate = useNavigate();
  const { roomId, id } = useParams();
  const activeRoomId = roomId || id;
  const { connection, clockOffset, sendPlayback } = useRoomSocket(activeRoomId, setRoom);

  // Fetch tracks library from backend
  useEffect(() => {
    async function fetchTracks() {
      try {
        const res = await fetch(`${API_URL}/api/tracks`, {
          method: "GET",
          credentials: "include",
        });

        const data = await res.json();
        if (!res.ok || !Array.isArray(data.tracks)) throw new Error("Unable to retrieve tracks.");
        setTracks(data.tracks);
      } catch (err) {
        setRoomError("Could not load the music library. Try refreshing the room.");
        console.error("Could not fetch tracks from server:", err);
      }
    }
    fetchTracks();
  }, []);


  const isHost = room.hostUsername === globalUser?.username;
  const canControl = isHost && connection.status === "connected";
  const currentTrack = tracks.find((track) => track.trackId === room.playback?.currentSongId);
  const queue = (room.queue || [])
    .map((item) => tracks.find((track) => track.trackId === (item.trackId || item.id)))
    .filter(Boolean);

  const handlePlayback = useCallback((action, details = {}) => {
    sendPlayback({ action, trackId: currentTrack?.trackId, ...details }, setRoomError);
  }, [currentTrack?.trackId, sendPlayback]);

  // Leave the room before going back home
  const handleLeaveRoom = async () => {
    const res = await fetch(
      `${API_URL}/api/rooms/${encodeURIComponent(activeRoomId)}/leave`,
      {
        method: "POST",
        credentials: "include",
      }
    );

    if (!res.ok) {
      throw new Error("Could not leave the room. Please try again.");
    }

    navigate("/home");
  };

  // Update the room queue one track at a time
  const handleQueueChange = async (action, track) => {
    setRoomError("");

    try {
      const res = await fetch(
        `${API_URL}/api/rooms/${encodeURIComponent(activeRoomId)}/queue`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ action, track: { trackId: track.trackId } }),
        }
      );

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Could not update the queue.");
      }
    } catch (err) {
      setRoomError(err.message || "Could not update the queue.");
    }
  };

  if (!activeRoomId || connection.status === "unavailable") {
    return (
      <div className="room-page">
        <p role="alert">{connection.message || "Choose a room to start listening."}</p>
        <Link to={activeRoomId ? `/join-room?roomId=${encodeURIComponent(activeRoomId)}` : "/join-room"}>Join Room</Link>
      </div>
    );
  }

  return (
    <div className="room-page">
      {connection.status !== "connected" && (
        <p className="room-status" role="status">
          {connection.status === "reconnecting" ? "Reconnecting to the room..." : "Connecting to the room..."}
        </p>
      )}
      {roomError && <p className="room-status" role="alert">{roomError}</p>}

      {/* Top Header & Center Axis Toggle Button */}
      {!isPlayerExpanded && (
        <div className={`room-header-area ${!isHeaderOpen ? "header-collapsed" : ""}`}>
          {isHeaderOpen && (
            <RoomHeader
              roomId={room.roomId || activeRoomId}
              description={room.description}
              roomType={room.isPrivate ? "Private Room" : "Public Room"}
              host={"Host: @" + (room.hostUsername || "unknown")}
              isHost={isHost}
              participants={room.participants?.length || 0}
              maxParticipants={room.maxParticipants || 10}
              roomData={room}
              onLeaveRoom={handleLeaveRoom}
            />
          )}

          {/* Small Arrow Button Centered on Header Horizontal Axis */}
          <button
            type="button"
            className={`axis-toggle-btn header-toggle-btn ${!isHeaderOpen ? "is-closed" : ""}`}
            onClick={() => setIsHeaderOpen((prev) => !prev)}
            title={isHeaderOpen ? "Hide header (▲)" : "Show header (▼)"}
            aria-label={isHeaderOpen ? "Hide header" : "Show header"}
          >
            {isHeaderOpen ? "▲" : "▼"}
          </button>
        </div>
      )}

      {/* Main Content Area: Left Panel, Center Player, Right Panel */}
      <main className={isPlayerExpanded ? "room-maximized-stage" : `room-middle-area ${!isHeaderOpen ? "full-height" : ""}`}>
        {/* Left Column: Library & Room Queue */}
        {!isPlayerExpanded && (
          <div className={`panel-column left-column ${!isLibraryOpen ? "col-closed" : ""}`}>
            {isLibraryOpen && (
              <aside className="room-panel-glass">
                <Library
                  tracks={tracks}
                  queue={queue}
                  currentTrackId={currentTrack?.trackId}
                  onSelectTrack={canControl ? (track) => handlePlayback("select", { trackId: track.trackId }) : undefined}
                  onAddToQueue={(track) => handleQueueChange("add", track)}
                  onRemoveFromQueue={(track) => handleQueueChange("remove", track)}
                />
              </aside>
            )}

            {/* Small Arrow Button Centered on Left Vertical Axis */}
            <button
              type="button"
              className={`axis-toggle-btn left-toggle-btn ${!isLibraryOpen ? "is-closed" : ""}`}
              onClick={() => setIsLibraryOpen((prev) => !prev)}
              title={isLibraryOpen ? "Hide library (◀)" : "Show library (▶)"}
              aria-label={isLibraryOpen ? "Hide library" : "Show library"}
            >
              {isLibraryOpen ? "◀" : "▶"}
            </button>
          </div>
        )}

        {/* Center Column: Music Player */}
        <section className="room-center-stage">
          <MusicPlayer
            isExpanded={isPlayerExpanded}
            onToggleExpand={() => setIsPlayerExpanded((prev) => !prev)}
            currentTrack={currentTrack}
            playback={room.playback}
            clockOffset={clockOffset}
            canControl={canControl}
            hasPlaylist={tracks.length > 0}
            onPlayback={handlePlayback}
            roomName={room.roomName || room.roomId || "Sonic Stream"}
          />
        </section>

        {/* Right Column: People */}
        {!isPlayerExpanded && (
          <div className={`panel-column right-column ${!isPeopleOpen ? "col-closed" : ""}`}>
            <button
              type="button"
              className={`axis-toggle-btn right-toggle-btn ${!isPeopleOpen ? "is-closed" : ""}`}
              onClick={() => setIsPeopleOpen((prev) => !prev)}
              title={isPeopleOpen ? "Hide people (▶)" : "Show people (◀)"}
              aria-label={isPeopleOpen ? "Hide people" : "Show people"}
            >
              {isPeopleOpen ? "▶" : "◀"}
            </button>

            {isPeopleOpen && (
              <aside className="room-panel-glass">
                <People participants={room.participants} />
              </aside>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
