import "./App.css";
import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import CreateRoom from "./pages/create-room";
import JoinRoom from "./pages/join-room";
import Profile from "./pages/profile";
import Login from "./pages/login";
import Room from "./pages/room";
import Home from "./pages/home";

import About from "./pages/about";
import Privacy from "./pages/privacy";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isNotificationOn, setIsNotificationOn] = useState(false);
  const [isFriendOn, setIsFriendOn] = useState(false);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home isLoggedIn={isLoggedIn} 
                                        isNotificationOn={isNotificationOn} 
                                        setIsNotificationOn={setIsNotificationOn}
                                        isFriendOn={isFriendOn}
                                        setIsFriendOn={setIsFriendOn}
                                        />} />

        <Route path="/create-room" element={<CreateRoom isLoggedIn={isLoggedIn} 
                                                        isNotificationOn={isNotificationOn} 
                                                        setIsNotificationOn={setIsNotificationOn}
                                                        isFriendOn={isFriendOn}
                                                        setIsFriendOn={setIsFriendOn}
                                                        />} />
        <Route path="/join-room" element={<JoinRoom isLoggedIn={isLoggedIn} 
                                                        isNotificationOn={isNotificationOn} 
                                                        setIsNotificationOn={setIsNotificationOn}
                                                        isFriendOn={isFriendOn}
                                                        setIsFriendOn={setIsFriendOn}
                                                        />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/login" element={<Login />} />
        <Route path="/room" element={<Room isLoggedIn={isLoggedIn} 
                                            isNotificationOn={isNotificationOn} 
                                            setIsNotificationOn={setIsNotificationOn}
                                            isFriendOn={isFriendOn}
                                            setIsFriendOn={setIsFriendOn}
                                            />} />
        <Route path="/room/:id" element={<Room isLoggedIn={isLoggedIn} 
                                               isNotificationOn={isNotificationOn} 
                                               setIsNotificationOn={setIsNotificationOn}
                                               isFriendOn={isFriendOn}
                                               setIsFriendOn={setIsFriendOn}
                                               />} />

        <Route path="/about" element={<About />} />
        <Route path="/privacy" element={<Privacy />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;