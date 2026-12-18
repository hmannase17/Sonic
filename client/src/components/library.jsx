import { useState } from "react";

export default function Library({
  tracks = [],
  queue = [],
  currentTrackId,
  onSelectTrack,
  onAddToQueue,
  onRemoveFromQueue,
  onQueueChange,
}) {
  const [search, setSearch] = useState("");
  const [internalQueue, setInternalQueue] = useState([]);

  // Use controlled queue if provided by parent (or fallback to internal)
  const activeQueue = queue !== undefined ? queue : internalQueue;
  const queueIds = new Set(activeQueue.map((t) => t.id || t.trackId));

  // Available tracks (top part): All songs except those already in the room queue
  const availableTracks = tracks.filter(
    (t) => !queueIds.has(t.id || t.trackId)
  );

  const filteredAvailable = availableTracks.filter(
    (t) =>
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      (t.artist && t.artist.toLowerCase().includes(search.toLowerCase()))
  );

  // Component-specific handler: add a track to current room queue
  const handleAdd = (track) => {
    const newQueue = [...activeQueue, track];
    if (onQueueChange) {
      onQueueChange(newQueue);
    } else {
      setInternalQueue(newQueue);
    }
    if (onAddToQueue) {
      onAddToQueue(track);
    }
  };

  // Component-specific handler: remove a track from room queue (returns it to top)
  const handleRemove = (track) => {
    const trackKey = track.id || track.trackId;
    const newQueue = activeQueue.filter(
      (t) => (t.id || t.trackId) !== trackKey
    );
    if (onQueueChange) {
      onQueueChange(newQueue);
    } else {
      setInternalQueue(newQueue);
    }
    if (onRemoveFromQueue) {
      onRemoveFromQueue(track);
    }
  };

  // Component-specific handler: select track for playback
  const handleSelect = (track) => {
    if (onSelectTrack) {
      onSelectTrack(track);
    }
  };

  const isQueueEmpty = activeQueue.length === 0;

  return (
    <div className="panel-container">
      <section
        className={`library-available-section ${
          isQueueEmpty ? "full-height" : ""
        }`}
      >
        <div className="panel-top">
          <div>
            <span className="panel-tag-label">AUDIO</span>
            <h3 className="panel-heading">Library</h3>
          </div>
          <span className="panel-badge">{availableTracks.length} available</span>
        </div>

        {/* Search bar */}
        <div className="panel-search-wrapper">
          <span className="panel-search-icon">⌕</span>
          <input
            type="text"
            placeholder="Search tracks, artists..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="panel-search-input"
          />
          {search && (
            <button
              type="button"
              className="panel-clear-btn"
              onClick={() => setSearch("")}
              title="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        {/* Available Songs List */}
        <div className="panel-items-list">
          {filteredAvailable.map((track) => {
            const trackKey = track.id || track.trackId;
            const isSelected = trackKey === currentTrackId;

            return (
              <div
                key={trackKey}
                className={`clean-track-item ${
                  isSelected ? "selected-track" : ""
                }`}
                onClick={onSelectTrack ? () => handleSelect(track) : undefined}
                title={onSelectTrack ? `Play ${track.title}` : track.title}
              >
                <div className="track-left">
                  <span className="track-play-indicator">
                    {isSelected ? "▶" : "♫"}
                  </span>
                  <div className="track-text">
                    <span className="track-title">{track.title}</span>
                    <span className="track-sub">{track.artist}</span>
                  </div>
                </div>

                <div className="track-right">
                  <span className="track-dur">{track.duration}</span>
                  <div className="track-action-buttons">
                    {/* Add to room queue button */}
                    <button
                      type="button"
                      className="track-add-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAdd(track);
                      }}
                      title="Add to room queue (+)"
                      aria-label="Add to room queue"
                    >
                      +
                    </button>

                    {/* Quick play button */}
                    <button
                      type="button"
                      className="track-quick-play"
                      disabled={!onSelectTrack}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelect(track);
                      }}
                      title="Play now"
                      aria-label="Play now"
                    >
                      ▶
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredAvailable.length === 0 && (
            <p className="panel-empty-text">
              {search
                ? `No tracks matching "${search}"`
                : "All songs have been added to the room queue."}
            </p>
          )}
        </div>
      </section>

      <section
        className={`library-queue-section ${
          isQueueEmpty ? "queue-empty" : "queue-active"
        }`}
      >
        {!isQueueEmpty && (
          <>
            <div className="panel-top">
              <div>
                <span className="panel-tag-label">ROOM QUEUE</span>
                <h3 className="panel-heading">Queue</h3>
              </div>
              <span className="panel-badge">{activeQueue.length} queued</span>
            </div>

            <div className="panel-items-list queue-items-list">
              {activeQueue.map((track, idx) => {
                const trackKey = track.id || track.trackId;
                const isSelected = trackKey === currentTrackId;

                return (
                  <div
                    key={`${trackKey}-${idx}`}
                    className={`clean-track-item ${
                      isSelected ? "selected-track" : ""
                    }`}
                    onClick={onSelectTrack ? () => handleSelect(track) : undefined}
                    title={onSelectTrack ? `Play ${track.title}` : track.title}
                  >
                    <div className="track-left">
                      <span className="queue-rank-badge">
                        {isSelected ? "▶" : `#${idx + 1}`}
                      </span>
                      <div className="track-text">
                        <span className="track-title">{track.title}</span>
                        <span className="track-sub">{track.artist}</span>
                      </div>
                    </div>

                    <div className="track-right">
                      <span className="track-dur">{track.duration}</span>
                      <div className="track-action-buttons">
                        {/* Remove from queue button */}
                        <button
                          type="button"
                          className="track-remove-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemove(track);
                          }}
                          title="Remove from queue (returns to library)"
                          aria-label="Remove from queue"
                        >
                          ✕
                        </button>

                        {/* Quick play button */}
                        <button
                          type="button"
                          className="track-quick-play"
                          disabled={!onSelectTrack}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelect(track);
                          }}
                          title="Play now"
                          aria-label="Play now"
                        >
                          ▶
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
