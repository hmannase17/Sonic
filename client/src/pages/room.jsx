import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";

import RoomHeader from "../components/roomHeader";
import Library from "../components/library";
import People from "../components/people";
import MusicPlayer from "../components/musicPlayer";

import "../styles/room.css";

const PLAYLIST = [
  { id: "1", title: "Midnight City", artist: "M83", duration: "4:04", durationSec: 244 },
  { id: "2", title: "Resonance", artist: "HOME", duration: "3:32", durationSec: 212 },
  { id: "3", title: "Nightcall", artist: "Kavinsky", duration: "4:19", durationSec: 259 },
  { id: "4", title: "Sunset Lover", artist: "Petit Biscuit", duration: "3:58", durationSec: 238 },
  { id: "5", title: "After Dark", artist: "Mr. Kitty", duration: "4:17", durationSec: 257 },
  { id: "6", title: "Memory Reboot", artist: "VOJ & Narvent", duration: "3:29", durationSec: 209 },
];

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

  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);

  const [isHeaderOpen, setIsHeaderOpen] = useState(true);
  const [isLibraryOpen, setIsLibraryOpen] = useState(true);
  const [isPeopleOpen, setIsPeopleOpen] = useState(true);
  const [isPlayerExpanded, setIsPlayerExpanded] = useState(false);

  const { roomId, id } = useParams();
  const activeRoomId = roomId || id;

  useEffect(() => {
    async function fetchRoom() {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/api/rooms/${encodeURIComponent(activeRoomId)}`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Unable to retrieve room.");
        setRoom({ ...data.room, participants: data.room?.participants || [] });
      } catch (error) {
        console.error("Unable to retrieve room data:", error);
      }
    }
    if (activeRoomId) fetchRoom();
  }, [activeRoomId]);

  const isHost = room.hostUsername === globalUser?.username;
  const currentTrack = PLAYLIST[currentTrackIndex] || PLAYLIST[0];

  return (
    <div className="room-page">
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
              setRoom={setRoom}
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
      {!isPlayerExpanded ? (
        <main className={`room-middle-area ${!isHeaderOpen ? "full-height" : ""}`}>
          {/* Left Column: Library */}
          <div className={`panel-column left-column ${!isLibraryOpen ? "col-closed" : ""}`}>
            {isLibraryOpen && (
              <aside className="room-panel-glass">
                <Library
                  tracks={PLAYLIST}
                  currentTrackId={currentTrack.id}
                  onSelectTrack={setCurrentTrackIndex}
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

          {/* Center Column: Music Player (Handles its own playback controls) */}
          <section className="room-center-stage">
            <MusicPlayer
              isExpanded={isPlayerExpanded}
              onToggleExpand={() => setIsPlayerExpanded(true)}
              playlist={PLAYLIST}
              currentTrackIndex={currentTrackIndex}
              onTrackChange={setCurrentTrackIndex}
              currentTrack={currentTrack}
              roomName={room.roomName || room.roomId || "Sonic Stream"}
            />
          </section>

          {/* Right Column: People */}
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
        </main>
      ) : (
        <main className="room-maximized-stage">
          <MusicPlayer
            isExpanded={isPlayerExpanded}
            onToggleExpand={() => setIsPlayerExpanded(false)}
            playlist={PLAYLIST}
            currentTrackIndex={currentTrackIndex}
            onTrackChange={setCurrentTrackIndex}
            currentTrack={currentTrack}
            roomName={room.roomName || room.roomId || "Sonic Stream"}
          />
        </main>
      )}
    </div>
  );
}
