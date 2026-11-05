import "./App.css";
import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import CreateRoom from "./pages/create-room";
import JoinRoom from "./pages/join-room";
import Profile from "./pages/profile";
import Login from "./pages/login";
import Room from "./pages/room";
import Home from "./pages/home";

import ProtectedRoutes from "./utils/ProtectedRoutes";

import About from "./pages/about";
import Privacy from "./pages/privacy";

function App() {
  const [globalUser, setGlobalUser] = useState(null);
  const [isNotificationOn, setIsNotificationOn] = useState(false);
  const [isFriendOn, setIsFriendOn] = useState(false);

  const isLoggedIn = globalUser !== null;

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Login setGlobalUser={setGlobalUser} />} path="/login" />
        <Route path="/" element={<Login setGlobalUser={setGlobalUser} />} />

        {/* Created a Protected Route */}
        <Route element={<ProtectedRoutes isLoggedIn={isLoggedIn} />}>  

          <Route path="/home" element={<Home isLoggedIn={isLoggedIn} 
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
          <Route path="/profile" element={<Profile 
                                            globalUser={globalUser}
                                            isLoggedIn={isLoggedIn}
                                            isNotificationOn={isNotificationOn}
                                            setIsNotificationOn={setIsNotificationOn}
                                            isFriendOn={isFriendOn}
                                            setIsFriendOn={setIsFriendOn}
                                            />} />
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
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;