import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import CreateRoom from "./pages/create-room";
import JoinRoom from "./pages/join-room";
import Login from "./pages/login";
import Room from "./pages/room";
import Home from "./pages/home";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/create-room" element={<CreateRoom />} />
        <Route path="/join-room" element={<JoinRoom />} />
        <Route path="/login" element={<Login />} />
        <Route path="/room" element={<Room />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;