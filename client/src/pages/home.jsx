import Animation from "/src/components/animation";
import Box from "/src/components/box";
import Header from "/src/components/header";
import Footer from "/src/components/footer";
import Container from "/src/components/container";

import "../styles/home.css";

export default function Home({
  isLoggedIn,
  isNotificationOn,
  setIsNotificationOn,
  isFriendOn,
  setIsFriendOn,
}) {
  const isPanelOpen = isNotificationOn || isFriendOn;

  return (
    <div className="home">
      <Header
        isLoggedIn={isLoggedIn}
        isNotificationOn={isNotificationOn}
        setIsNotificationOn={setIsNotificationOn}
        isFriendOn={isFriendOn}
        setIsFriendOn={setIsFriendOn}
      />

      <main className={`middle ${isPanelOpen ? "side-open" : ""}`}>
        <div className="main-content">
          <Animation />

          <div className="home-hero-text">
            <span className="home-eyebrow">SYNCHRONIZED AUDIO EXPERIENCE</span>
            <h1 className="home-title">Music Sounds Better Together</h1>
            <p className="home-subtitle">
              Start a room to broadcast your favorite tracks or join friends to listen in perfect sync.
            </p>
          </div>

          <div className="left">
            <Box>Create-Room</Box>
            <Box>Join-Room</Box>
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
