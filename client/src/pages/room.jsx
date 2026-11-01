import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Header from "../components/header";
import Footer from "../components/footer";
import Container from "../components/container";

import "../styles/room.css";

const SAMPLE_PLAYLIST = [
  {
    id: "track-1",
    title: "Midnight City",
    artist: "M83",
    album: "Hurry Up, We're Dreaming",
    duration: "4:04",
    durationSec: 244,
    cover: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=500&auto=format&fit=crop&q=60",
    addedBy: "Host",
  },
  {
    id: "track-2",
    title: "Sunset Lover",
    artist: "Petit Biscuit",
    album: "Presence",
    duration: "3:58",
    durationSec: 238,
    cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=60",
    addedBy: "Host",
  },
  {
    id: "track-3",
    title: "Resonance",
    artist: "HOME",
    album: "Odyssey",
    duration: "3:32",
    durationSec: 212,
    cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=60",
    addedBy: "alex_tunes",
  },
  {
    id: "track-4",
    title: "After Dark",
    artist: "Mr. Kitty",
    album: "Time",
    duration: "4:17",
    durationSec: 257,
    cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=60",
    addedBy: "sarah_waves",
  },
];

const INITIAL_LISTENERS = [
  { id: "user-1", name: "You", isHost: true, avatar: "🎧" },
  { id: "user-2", name: "alex_tunes", isHost: false, avatar: "⚡" },
  { id: "user-3", name: "sarah_waves", isHost: false, avatar: "🌊" },
  { id: "user-4", name: "marcus_j", isHost: false, avatar: "🎸" },
];

export default function Room({
  isLoggedIn,
  isNotificationOn,
  setIsNotificationOn,
  isFriendOn,
  setIsFriendOn,
}) {
  const { id } = useParams();
  const navigate = useNavigate();
  const isPanelOpen = isNotificationOn || isFriendOn;

  // Retrieve room session saved during create or join
  const [roomData] = useState(() => {
    try {
      const saved = localStorage.getItem("sonic_active_room");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.roomId === id || !id) {
          return parsed;
        }
      }
    } catch {
      // fallback
    }
    return {
      roomId: id || "SONIC-LIVE",
      roomName: `Sonic Room #${id || "LIVE"}`,
      roomType: "public",
      isHost: true,
      maxUsers: "20",
    };
  });

  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [currentSeconds, setCurrentSeconds] = useState(48);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [activeTab, setActiveTab] = useState("queue"); // 'queue' | 'listeners' | 'chat'

  // Chat state
  const [chatMessages, setChatMessages] = useState([
    { id: 1, user: "Sonic Bot", text: "Welcome to the room! Audio is streaming in-sync.", isSystem: true },
    { id: 2, user: "alex_tunes", text: "This song is an absolute vibe 🔥", isSystem: false },
    { id: 3, user: "sarah_waves", text: "Bassline hits so clean on headphones!", isSystem: false },
  ]);
  const [chatInput, setChatInput] = useState("");

  // Floating reactions
  const [reactions, setReactions] = useState([]);

  const currentTrack = SAMPLE_PLAYLIST[currentTrackIndex] || SAMPLE_PLAYLIST[0];

  // Simulated playback timer
  useEffect(() => {
    let interval = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentSeconds((prev) => {
          if (prev >= currentTrack.durationSec) {
            // Next track
            setCurrentTrackIndex((idx) => (idx + 1) % SAMPLE_PLAYLIST.length);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentTrack.durationSec]);

  function formatTime(secs) {
    const mins = Math.floor(secs / 60);
    const remainder = Math.floor(secs % 60);
    return `${mins}:${remainder < 10 ? "0" : ""}${remainder}`;
  }

  function handleCopyCode() {
    const code = roomData.roomId || id;
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  }

  function handlePlayPause() {
    setIsPlaying((prev) => !prev);
  }

  function handleNextTrack() {
    setCurrentTrackIndex((idx) => (idx + 1) % SAMPLE_PLAYLIST.length);
    setCurrentSeconds(0);
  }

  function handlePrevTrack() {
    if (currentSeconds > 3) {
      setCurrentSeconds(0);
    } else {
      setCurrentTrackIndex((idx) => (idx - 1 + SAMPLE_PLAYLIST.length) % SAMPLE_PLAYLIST.length);
      setCurrentSeconds(0);
    }
  }

  function handleScrubberChange(e) {
    setCurrentSeconds(Number(e.target.value));
  }

  const reactionCounter = useRef(0);
  const messageCounter = useRef(10);

  function handleReaction(emoji) {
    reactionCounter.current += 1;
    const count = reactionCounter.current;
    const reaction = {
      id: count,
      emoji,
      left: 15 + ((count * 17) % 70),
    };
    setReactions((prev) => [...prev, reaction]);
    setTimeout(() => {
      setReactions((prev) => prev.filter((r) => r.id !== reaction.id));
    }, 2000);
  }

  function handleSendMessage(e) {
    e.preventDefault();
    if (!chatInput.trim()) return;

    messageCounter.current += 1;
    const newId = messageCounter.current;
    setChatMessages((prev) => [
      ...prev,
      {
        id: newId,
        user: "You",
        text: chatInput.trim(),
        isSystem: false,
      },
    ]);
    setChatInput("");
  }

  return (
    <div className="room-page">
      <Header
        isLoggedIn={isLoggedIn}
        isNotificationOn={isNotificationOn}
        setIsNotificationOn={setIsNotificationOn}
        isFriendOn={isFriendOn}
        setIsFriendOn={setIsFriendOn}
      />

      {/* Floating emoji reactions layer */}
      <div className="reaction-overlay">
        {reactions.map((r) => (
          <span
            key={r.id}
            className="floating-reaction"
            style={{ left: `${r.left}%` }}
          >
            {r.emoji}
          </span>
        ))}
      </div>

      <main className={`room-middle ${isPanelOpen ? "side-open" : ""}`}>
        <div className="room-content">
          {/* Top Room Banner / Header */}
          <div className="room-top-bar">
            <div className="room-info-group">
              <button
                type="button"
                className="btn-leave-room"
                onClick={() => navigate("/")}
                title="Leave Room"
              >
                ← Leave
              </button>

              <div className="room-titles">
                <div className="room-badge-row">
                  <span className="room-status-badge">
                    <span className="live-pulse"></span>
                    <span>Synchronized • 0ms drift</span>
                  </span>
                  <span className="room-privacy-tag">
                    {roomData.roomType === "private" ? "🔒 Private" : "🌐 Public"}
                  </span>
                </div>
                <h1 className="room-heading-name">
                  {roomData.roomName || `Room #${roomData.roomId || id}`}
                </h1>
              </div>
            </div>

            <div className="room-code-badge-group">
              <span className="room-code-label">Room Code:</span>
              <button
                type="button"
                className={`btn-copy-code ${copiedCode ? "copied" : ""}`}
                onClick={handleCopyCode}
                title="Click to copy code"
              >
                <span className="code-text">#{roomData.roomId || id}</span>
                <span className="copy-icon">{copiedCode ? "✓ Copied" : "📋 Copy"}</span>
              </button>
            </div>
          </div>

          {/* Main 2-Column Room Workspace */}
          <div className="room-workspace-grid">
            {/* Left: Main Audio Player & Visualizer */}
            <div className="room-player-card">
              <div className="album-art-stage">
                <div className={`album-art-disc ${isPlaying ? "spinning" : ""}`}>
                  <img
                    src={currentTrack.cover}
                    alt={currentTrack.title}
                    className="album-cover-img"
                  />
                  <div className="vinyl-center-hole"></div>
                </div>

                <div className="glow-backdrop"></div>
              </div>

              {/* Track Info */}
              <div className="now-playing-info">
                <div className="soundwave-equalizer">
                  <div className={`eq-bar ${isPlaying ? "active" : ""}`}></div>
                  <div className={`eq-bar ${isPlaying ? "active" : ""}`}></div>
                  <div className={`eq-bar ${isPlaying ? "active" : ""}`}></div>
                  <div className={`eq-bar ${isPlaying ? "active" : ""}`}></div>
                </div>
                <h2 className="current-track-title">{currentTrack.title}</h2>
                <p className="current-track-artist">
                  {currentTrack.artist} • <span>{currentTrack.album}</span>
                </p>
              </div>

              {/* Scrubber Timeline */}
              <div className="timeline-container">
                <span className="time-display">{formatTime(currentSeconds)}</span>
                <input
                  type="range"
                  min="0"
                  max={currentTrack.durationSec}
                  value={currentSeconds}
                  onChange={handleScrubberChange}
                  className="timeline-slider"
                  style={{
                    "--timeline-percent": `${(currentSeconds / currentTrack.durationSec) * 100}%`,
                  }}
                />
                <span className="time-display">{currentTrack.duration}</span>
              </div>

              {/* Player Controls */}
              <div className="player-controls-row">
                <button
                  type="button"
                  className="ctrl-btn secondary"
                  onClick={handlePrevTrack}
                  title="Previous Track"
                >
                  ⏮
                </button>

                <button
                  type="button"
                  className={`ctrl-btn primary ${isPlaying ? "playing" : ""}`}
                  onClick={handlePlayPause}
                  title={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? "❚❚" : "▶"}
                </button>

                <button
                  type="button"
                  className="ctrl-btn secondary"
                  onClick={handleNextTrack}
                  title="Next Track"
                >
                  ⏭
                </button>

                {/* Volume control */}
                <div className="volume-control-wrapper">
                  <button
                    type="button"
                    className="volume-icon-btn"
                    onClick={() => setIsMuted((m) => !m)}
                  >
                    {isMuted || volume === 0 ? "🔇" : volume < 50 ? "🔉" : "🔊"}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={isMuted ? 0 : volume}
                    onChange={(e) => {
                      setVolume(Number(e.target.value));
                      if (isMuted) setIsMuted(false);
                    }}
                    className="volume-slider"
                  />
                </div>
              </div>

              {/* Live sync attribution banner */}
              <div className="sync-broadcast-bar">
                <span className="sync-icon">🎧</span>
                <span className="sync-caption">
                  {roomData.isHost
                    ? "You are hosting this session. Audio timeline is synchronized for everyone."
                    : "Synchronized with Host. Audio plays in exact unison."}
                </span>
              </div>

              {/* Live emoji reactions */}
              <div className="reaction-action-bar">
                <span className="reaction-bar-label">Send Reaction:</span>
                <div className="reaction-buttons">
                  {["🔥", "❤️", "🎵", "🚀", "👏"].map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      className="btn-reaction"
                      onClick={() => handleReaction(emoji)}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Sidebar Tabs (Queue, Listeners, Chat) */}
            <div className="room-sidebar-card">
              <div className="sidebar-tabs">
                <button
                  type="button"
                  className={`sidebar-tab-btn ${activeTab === "queue" ? "active" : ""}`}
                  onClick={() => setActiveTab("queue")}
                >
                  <span>Queue ({SAMPLE_PLAYLIST.length})</span>
                </button>

                <button
                  type="button"
                  className={`sidebar-tab-btn ${activeTab === "listeners" ? "active" : ""}`}
                  onClick={() => setActiveTab("listeners")}
                >
                  <span>Listeners ({INITIAL_LISTENERS.length})</span>
                </button>

                <button
                  type="button"
                  className={`sidebar-tab-btn ${activeTab === "chat" ? "active" : ""}`}
                  onClick={() => setActiveTab("chat")}
                >
                  <span>Room Chat</span>
                </button>
              </div>

              {/* Tab 1: Queue */}
              {activeTab === "queue" && (
                <div className="tab-pane queue-pane">
                  <div className="queue-list">
                    {SAMPLE_PLAYLIST.map((track, idx) => {
                      const isSelected = idx === currentTrackIndex;
                      return (
                        <div
                          key={track.id}
                          className={`queue-item ${isSelected ? "now-playing" : ""}`}
                          onClick={() => {
                            setCurrentTrackIndex(idx);
                            setCurrentSeconds(0);
                            setIsPlaying(true);
                          }}
                        >
                          <span className="queue-index">
                            {isSelected ? "▶" : idx + 1}
                          </span>
                          <img
                            src={track.cover}
                            alt={track.title}
                            className="queue-thumb"
                          />
                          <div className="queue-track-info">
                            <span className="queue-title">{track.title}</span>
                            <span className="queue-artist">{track.artist}</span>
                          </div>
                          <span className="queue-duration">{track.duration}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tab 2: Listeners */}
              {activeTab === "listeners" && (
                <div className="tab-pane listeners-pane">
                  <div className="listeners-header">
                    <span>Connected ({INITIAL_LISTENERS.length})</span>
                    <button
                      type="button"
                      className="btn-invite-chip"
                      onClick={handleCopyCode}
                    >
                      + Invite Friend
                    </button>
                  </div>
                  <div className="listeners-list">
                    {INITIAL_LISTENERS.map((user) => (
                      <div key={user.id} className="listener-item">
                        <div className="listener-avatar">{user.avatar}</div>
                        <div className="listener-info">
                          <span className="listener-name">{user.name}</span>
                          <span className="listener-status">
                            {user.isHost ? "👑 Room Host" : "🟢 Listening"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 3: Chat */}
              {activeTab === "chat" && (
                <div className="tab-pane chat-pane">
                  <div className="chat-messages-container">
                    {chatMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`chat-msg ${msg.isSystem ? "system" : msg.user === "You" ? "own" : ""}`}
                      >
                        {!msg.isSystem && (
                          <span className="chat-user">@{msg.user}: </span>
                        )}
                        <span className="chat-text">{msg.text}</span>
                      </div>
                    ))}
                  </div>

                  <form className="chat-input-form" onSubmit={handleSendMessage}>
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Say something to the room..."
                      maxLength={140}
                      className="chat-input"
                    />
                    <button type="submit" className="btn-chat-send">
                      Send
                    </button>
                  </form>
                </div>
              )}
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
