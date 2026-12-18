import { useState, useEffect, useRef, useCallback } from "react";
import { API_URL } from "../utils/api";

export default function MusicPlayer({
  isExpanded,
  onToggleExpand,
  currentTrack,
  playback,
  clockOffset,
  canControl,
  hasPlaylist,
  onPlayback,
  roomName = "Sonic Listening Room",
}) {
  const audioRef = useRef(null);
  const blockedRef = useRef(false);
  const lastEndedRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackError, setPlaybackError] = useState("");

  const apiUrl = new URL(API_URL || "/", window.location.origin);
  const audioSrc = currentTrack?.audioUrl
    ? new URL(currentTrack.audioUrl, apiUrl).href
    : undefined;

  // Component-specific handler: Start audio playback
  const playAudio = useCallback(() => {
    const audio = audioRef.current;
    if (audio.error) audio.load();

    audio.play()
      .then(() => setPlaybackError(""))
      .catch((err) => {
        if (err.name === "AbortError") return;
        blockedRef.current = true;
        setPlaybackError(err.name === "NotAllowedError"
          ? "Enable audio to listen along."
          : "Could not play this track. Please try again.");
      });
  }, []);

  const { currentTime: roomPosition, isPlaying: roomIsPlaying, updatedAt } = playback;

  const handleEnded = useCallback(() => {
    if (canControl && roomIsPlaying && lastEndedRef.current !== updatedAt) {
      lastEndedRef.current = updatedAt;
      onPlayback("ended");
    }
  }, [canControl, onPlayback, roomIsPlaying, updatedAt]);

  // Correct drift against the timestamp sent by the server
  const syncAudio = useCallback((force = false) => {
    const audio = audioRef.current;
    if (!audioSrc || !audio || audio.readyState === 0) return;

    const elapsed = roomIsPlaying && updatedAt
      ? Math.max(0, Date.now() + clockOffset - new Date(updatedAt).getTime()) / 1000
      : 0;
    const position = Math.min(audio.duration, roomPosition + elapsed);
    if (Number.isFinite(position) && Math.abs(audio.currentTime - position) > (force ? 0.12 : 0.75)) {
      audio.currentTime = position;
    }

    if (!roomIsPlaying) {
      audio.pause();
    } else if (position >= audio.duration) {
      handleEnded();
    } else if (audio.paused && !blockedRef.current) {
      playAudio();
    }
  }, [audioSrc, clockOffset, handleEnded, playAudio, roomIsPlaying, roomPosition, updatedAt]);

  useEffect(() => {
    syncAudio(true);
    const timer = setInterval(syncAudio, 1000);
    return () => clearInterval(timer);
  }, [syncAudio]);

  useEffect(() => {
    const audio = audioRef.current;
    return () => audio.pause();
  }, []);

  useEffect(() => {
    audioRef.current.volume = volume / 100;
  }, [volume]);

  const handleEnableAudio = () => {
    blockedRef.current = false;
    playAudio();
  };

  // Update the timeline from the audio element
  const handleAudioProgress = (e) => {
    const audio = e.currentTarget;
    setCurrentSec(audio.currentTime);
    setTotalDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
  };

  const handleSeek = (e) => {
    onPlayback("seek", { position: Number(e.target.value) });
  };

  const formatTime = (sec) => {
    const mins = Math.floor(sec / 60);
    const rem = Math.floor(sec % 60);
    return `${mins}:${rem < 10 ? "0" : ""}${rem}`;
  };

  const percent = totalDuration > 0 ? Math.min(100, (currentSec / totalDuration) * 100) : 0;

  return (
    <div className={`open-music-player ${isExpanded ? "expanded-mode" : ""}`}>
      <audio
        ref={audioRef}
        src={audioSrc}
        preload="metadata"
        muted={isMuted}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEmptied={(e) => {
          setIsPlaying(false);
          handleAudioProgress(e);
        }}
        onLoadStart={() => {
          blockedRef.current = false;
          setPlaybackError("");
        }}
        onLoadedMetadata={(e) => {
          handleAudioProgress(e);
          syncAudio(true);
        }}
        onDurationChange={handleAudioProgress}
        onTimeUpdate={handleAudioProgress}
        onEnded={() => {
          setIsPlaying(false);
          handleEnded();
        }}
        onError={() => {
          blockedRef.current = true;
          setPlaybackError("Could not load this track. Please try again.");
        }}
      />

      {/* Top Info Bar */}
      <div className="player-meta-top">
        <div className="player-stream-badge">
          <span className="live-status-dot" />
          <span className="player-room-name">{roomName}</span>
        </div>

        {onToggleExpand && (
          <button
            type="button"
            className="player-expand-btn"
            onClick={onToggleExpand}
            title={isExpanded ? "Minimize player" : "Maximize player"}
            aria-label={isExpanded ? "Minimize player" : "Maximize player"}
          >
            {isExpanded ? "✕" : "⛶"}
          </button>
        )}
      </div>

      {/* Center Stage: Vinyl & Visuals */}
      <div className="player-center-stage">
        <div className="vinyl-stage-wrapper">
          <div className={`vinyl-disc-element ${isPlaying ? "vinyl-playing" : ""}`}>
            <div className="vinyl-ring-1" />
            <div className="vinyl-ring-2" />
            <div className="vinyl-center-label">
              <span className="vinyl-music-icon">♫</span>
            </div>
          </div>
        </div>

        {/* Track Title & Artist */}
        <div className="player-titles">
          <div className="soundwave-equalizer">
            {[1, 2, 3, 4, 5, 6, 7].map((bar) => (
              <div
                key={bar}
                className={`eq-bar bar-${bar} ${isPlaying ? "eq-active" : ""}`}
              />
            ))}
          </div>

          <h2 className="current-song-heading">{currentTrack?.title || "Choose a track"}</h2>
          <p className="current-artist-sub">{currentTrack?.artist}</p>
        </div>
      </div>

      {/* Bottom Area: Timeline & Controls */}
      <div className="player-bottom-stage">
        {/* Scrubber Timeline */}
        <div className="scrubber-row">
          <span className="time-stamp-label">{formatTime(currentSec)}</span>

          <div className="scrubber-bar-wrapper">
            <input
              type="range"
              className="scrubber-input"
              min="0"
              max={totalDuration}
              step="any"
              value={Math.min(currentSec, totalDuration)}
              onChange={handleSeek}
              disabled={!canControl || !totalDuration}
              aria-label="Playback position"
            />
            <div className="scrubber-track-line" aria-hidden="true">
              <div
                className="scrubber-progress-fill"
                style={{ width: `${percent}%` }}
              />
              <div
                className="scrubber-handle-thumb"
                style={{ left: `${percent}%` }}
              />
            </div>
          </div>

          <span className="time-stamp-label">
            {formatTime(totalDuration)}
          </span>
        </div>

        {playbackError && (
          <div className="room-status">
            <p role="status">{playbackError}</p>
            {roomIsPlaying && <button type="button" onClick={handleEnableAudio}>Enable audio</button>}
          </div>
        )}
        {!canControl && <p className="panel-empty-text">The host controls playback.</p>}

        {/* Playback Controls & Volume */}
        <div className="controls-row">
          <div className="main-playback-buttons">
            <button
              type="button"
              className="ctrl-btn-secondary prev-btn"
              onClick={() => onPlayback("previous")}
              disabled={!canControl || !hasPlaylist}
              title="Previous song"
              aria-label="Previous song"
            >
              ⏮
            </button>

            <button
              type="button"
              className="ctrl-btn-primary play-btn"
              onClick={() => onPlayback(roomIsPlaying ? "pause" : "play")}
              disabled={!canControl || !audioSrc}
              title={roomIsPlaying ? "Pause" : "Play"}
              aria-label={roomIsPlaying ? "Pause" : "Play"}
            >
              {roomIsPlaying ? "❚❚" : "▶"}
            </button>

            <button
              type="button"
              className="ctrl-btn-secondary next-btn"
              onClick={() => onPlayback("next")}
              disabled={!canControl || !hasPlaylist}
              title="Next song"
              aria-label="Next song"
            >
              ⏭
            </button>
          </div>

          {/* Small Volume Controls */}
          <div className="volume-controls-wrap">
            <button
              type="button"
              className="volume-mute-btn"
              onClick={() => setIsMuted((m) => !m)}
              title={isMuted || volume === 0 ? "Unmute" : "Mute"}
              aria-label={isMuted || volume === 0 ? "Unmute" : "Mute"}
            >
              {isMuted || volume === 0 ? "🔇" : "🔊"}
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
              className="volume-range-slider"
              title="Volume"
              aria-label="Volume"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
