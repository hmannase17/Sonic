import "./App.css";
import { useState , useEffect } from "react";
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
  const [authLoading, setAuthLoading] = useState(true);

  const isLoggedIn = globalUser !== null;

  useEffect(() => {
        async function checkAuth() {
            try {
                const API_URL = import.meta.env.VITE_API_URL;
                const response = await fetch(`${API_URL}/api/auth/me`,{
                  method: "GET",
                  credentials: "include"  // for the browser to send authentication cookies
                });

                if (!response.ok) {
                  setGlobalUser(null);
                  return;
                }

                const data = await response.json();
                setGlobalUser(data.user);

            } catch (error) {
                console.error("Session restoration failed:", error);
                setGlobalUser(null);
            } finally {
                setAuthLoading(false);
            }
        }

        checkAuth();
    }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Login setGlobalUser={setGlobalUser} />} path="/login" />
        <Route path="/" element={<Login setGlobalUser={setGlobalUser} />} />

        {/* Created a Protected Route */}
        <Route element={<ProtectedRoutes isLoggedIn={isLoggedIn} authLoading={authLoading} />}>  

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
          <Route path="/room" element={<Room  globalUser={globalUser}
                                              isLoggedIn={isLoggedIn} 
                                              isNotificationOn={isNotificationOn} 
                                              setIsNotificationOn={setIsNotificationOn}
                                              isFriendOn={isFriendOn}
                                              setIsFriendOn={setIsFriendOn}
                                              />} />
          <Route path="/room/:roomId" element={<Room globalUser={globalUser}
                                                isLoggedIn={isLoggedIn} 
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