import { API_URL } from "../utils/api";
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Header from "../components/header";
import Footer from "../components/footer";
import Animation from "../components/animation";
import Container from "../components/container";

import "../styles/join-room.css";

export default function JoinRoom({ isLoggedIn, isNotificationOn, setIsNotificationOn, isFriendOn, setIsFriendOn,}) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isPanelOpen = isNotificationOn || isFriendOn;

  const [publicRooms, setPublicRooms] = useState([]);  // for public lists
  const [isLoadingRooms, setIsLoadingRooms] = useState(false);
  const [publicRoomsError, setPublicRoomsError] = useState("");

  const [activeTab, setActiveTab] = useState("code"); // 'code' | 'browse'
  const [enteredCode, setRoomCode] = useState(null);
  const roomCode = enteredCode ?? searchParams.get("roomId") ?? "";
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isJoining, setIsJoining] = useState(false);

  useEffect(() => {
    async function fetchPublicRooms() {
      setIsLoadingRooms(true);

      try {
        const res = await fetch(`${API_URL}/api/rooms/public`,{
          credentials: "include",
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || "Could not fetch public rooms.");
        }
        setPublicRooms(data.rooms || []);
      } 
      catch (err) {
        setPublicRoomsError(err.message);
      } 
      finally {
        setIsLoadingRooms(false);
      }
    }
    fetchPublicRooms();
  }, []);

  async function joinRoomRequest(roomId, roomPassword = "") {
      setIsJoining(true);
      setError("");

      try {
          const res = await fetch(`${API_URL}/api/rooms/${encodeURIComponent(roomId)}/join`,
              {
                  method: "POST",
                  headers: {
                      "Content-Type": "application/json",
                  },
                  credentials: "include",
                  body: JSON.stringify({
                      password: roomPassword,
                  }),
              }
          );

          const data = await res.json();

          if (!res.ok || !data.success) {
              throw new Error(data.message || "Could not join room.");
          }

          navigate(`/room/${encodeURIComponent(data.roomId)}`);

      } catch (err) {
          setError(err.message || "Something went wrong.");
      } finally {
          setIsJoining(false);
      }
  }

  function handleCodeChange(e) {
    const clean = e.target.value.replace(/#/g, "");
    setRoomCode(clean);
    if (error) setError("");
  }

  async function handleJoinByCode(e) {
      e.preventDefault();

      const cleanCode = roomCode.trim().replace(/\s+/g, "");

      if (!cleanCode) {
          setError("Please enter a room code.");
          return;
      }

      if (cleanCode.length < 4) {
          setError("Room name must be at least 4 characters.");
          return;
      }

      await joinRoomRequest(cleanCode, password.trim());
  }

  async function handleQuickJoin(room) {
      await joinRoomRequest(room.roomId);
  }

  function handleCancel() {
    navigate("/home");
  }

  return (
    <div className="join-room-page">
      <Header
        isLoggedIn={isLoggedIn}
        isNotificationOn={isNotificationOn}
        setIsNotificationOn={setIsNotificationOn}
        isFriendOn={isFriendOn}
        setIsFriendOn={setIsFriendOn}
      />

      <main className={`join-room-middle ${isPanelOpen ? "side-open" : ""}`}>
        <div className="join-room-content">
          <div className="join-room-banner">
            <Animation />
          </div>

          <div className="join-room-grid">
            {/* Visual Showcase Card */}
            <div className="join-room-showcase">
              <div className="showcase-card">
                <div className="showcase-img-container">
                  <img
                    src="/img/join-room.png"
                    alt="Join Room Artwork"
                    className="showcase-img"
                  />
                  <div className="showcase-badge">
                    <span className="live-pulse"></span>
                    <span>Live Broadcasts</span>
                  </div>
                </div>

                <div className="showcase-details">
                  <div className="showcase-header">
                    <span className="showcase-type-tag">⚡ Instant Sync</span>
                    <span className="showcase-listeners-tag">Global Audio</span>
                  </div>

                  <h3 className="showcase-title">
                    {roomCode.trim() ? `Connecting to #${roomCode}` : "Join the Frequency"}
                  </h3>

                  <p className="showcase-desc">
                    Join a room to listen along. Sonic catches you up to the host when you join.
                  </p>

                  <div className="sync-features-list">
                    <div className="sync-feature-item">
                      <span className="feature-dot">♫</span>
                      <span>Automatic playback sync</span>
                    </div>
                    <div className="sync-feature-item">
                      <span className="feature-dot">⚡</span>
                      <span>Live host track control & shared queue</span>
                    </div>
                  </div>

                  <div className="showcase-sync-indicator">
                    <div className="soundwave-bar bar-1"></div>
                    <div className="soundwave-bar bar-2"></div>
                    <div className="soundwave-bar bar-3"></div>
                    <div className="soundwave-bar bar-4"></div>
                    <div className="soundwave-bar bar-5"></div>
                    <span className="sync-text">Device clock synchronization ready</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Form Section */}
            <div className="join-room-form-section">
              <div className="join-room-card">
                <div className="form-header">
                  <span className="form-eyebrow">TUNE IN TOGETHER</span>
                  <h1 className="form-title">Join Room</h1>
                  <p className="form-subtitle">
                    Enter a room code or hop into an active public session.
                  </p>
                </div>

                {/* Tab Switcher */}
                <div className="join-tabs">
                  <button
                    type="button"
                    className={`tab-btn ${activeTab === "code" ? "active" : ""}`}
                    onClick={() => {
                      setActiveTab("code");
                      setError("");
                    }}
                  >
                    <span>🔑 Enter Code</span>
                  </button>
                  <button
                    type="button"
                    className={`tab-btn ${activeTab === "browse" ? "active" : ""}`}
                    onClick={() => {
                      setActiveTab("browse");
                      setError("");
                    }}
                  >
                    <span>📻 Live Public Rooms</span>
                  </button>
                </div>

                {error && <div className="form-error-alert">{error}</div>}

                {/* Tab 1: Enter Room Code Form */}
                {activeTab === "code" ? (
                  <form className="join-code-form" onSubmit={handleJoinByCode}>
                    <div className="form-group">
                      <label htmlFor="room-code">
                        Room Code <span className="required-star">*</span>
                      </label>
                      <div className="room-code-input-wrapper">
                        <span className="input-prefix">#</span>
                        <input
                          type="text"
                          id="room-code"
                          name="roomCode"
                          value={roomCode}
                          onChange={handleCodeChange}
                          placeholder="e.g., Late Night Lo-Fi"
                          maxLength={30}
                          autoComplete="off"
                          className="room-code-input"
                          required
                        />
                      </div>
                      <span className="form-helper-text">
                          Enter the room name shared by the host.
                      </span>
                    </div>

                    <div className="form-group">
                      <label htmlFor="room-password">
                        Room Password <span className="optional-tag">(If private)</span>
                      </label>
                      <input
                        type="password"
                        id="room-password"
                        name="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter room passcode (if required)"
                      />
                      <span className="form-helper-text">
                        Leave blank if joining an open public room.
                      </span>
                    </div>

                    <div className="form-actions">
                      <button
                        type="submit"
                        className="btn-join-room"
                        disabled={isJoining}
                      >
                        <span>{isJoining ? "Connecting..." : "Join Session"}</span>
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
                ) : (
                  /* Tab 2: Browse Public Rooms */
                  <div className="public-rooms-list">
                    <p className="public-rooms-intro">
                      Click any live room below to jump straight into sync:
                    </p>

                    <div className="rooms-scroll-area">
                       {publicRoomsError ? (
                          <p className="form-error-alert">{publicRoomsError}</p>)
                            : isLoadingRooms ? ( <p>Loading public rooms...</p> ) 
                            : publicRooms.length === 0 ? ( <p>No active public rooms available.</p>) 
                            : (
                          publicRooms.map((room) => (
                              <div key={room.roomId} className="public-room-item">

                                  <div className="room-item-info">
                                      <div className="room-item-top">
                                          <span className="room-genre-badge">
                                              Public
                                          </span>

                                          <span className="room-listeners-badge">
                                              👥 {room.currentParticipants}/{room.maxParticipants}
                                          </span>
                                      </div>

                                      <h4 className="room-item-title">
                                          {room.roomName || room.roomId}
                                      </h4>

                                      <div className="room-item-meta">
                                          <span className="room-item-host">
                                              Host: @{room.hostUsername}
                                          </span>
                                      </div>
                                  </div>

                                  <button
                                      type="button"
                                      className="btn-quick-join"
                                      onClick={() => handleQuickJoin(room)}
                                      disabled={
                                          isJoining ||
                                          room.currentParticipants >= room.maxParticipants
                                      }
                                  >
                                      <span>Join</span>
                                      <span className="btn-icon-sm">➔</span>
                                  </button>

                              </div>
                          ))
                      )}

                    </div>

                    <div className="form-actions browse-actions">
                      <button
                        type="button"
                        className="btn-cancel"
                        onClick={handleCancel}
                      >
                        Back to Home
                      </button>
                    </div>
                  </div>
                )}
              </div>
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
