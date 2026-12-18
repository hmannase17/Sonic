export default function People({ participants = [] }) {
  const count = participants.length;
  const online = participants.filter(person => person.isConnected).length;

  return (
    <div className="panel-container">
      <div className="panel-top">
        <div>
          <span className="panel-tag-label">SYNC SESSION</span>
          <h3 className="panel-heading">Listeners</h3>
        </div>
        <span className="panel-badge">{online} online</span>
      </div>

      <div className="people-sync-status">
        <span className="sync-glow-dot" />
        <span>Shared playback</span>
      </div>

      <div className="panel-items-list">
        {count === 0 ? (
          <p className="panel-empty-text">No listeners in the room yet.</p>
        ) : (
          participants.map((person, idx) => {
            const isHost = person.role === "host";
            const name = person.username || `User #${idx + 1}`;

            return (
              <div key={person.username || idx} className="clean-person-item">
                <div className="person-left">
                  <span className={`person-avatar ${isHost ? "host-avatar" : ""}`}>
                    {isHost ? "👑" : "🎧"}
                  </span>
                  <div className="person-info">
                    <span className="person-name">{name}</span>
                    <span className="person-role-text">
                      {isHost ? "Host & DJ" : "Listener"}
                    </span>
                  </div>
                </div>

                <div className="person-right">
                  {isHost ? (
                    <span className="host-badge-chip">HOST</span>
                  ) : (
                    <span className="synced-badge-chip">{person.isConnected ? "ONLINE" : "CONNECTING"}</span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
