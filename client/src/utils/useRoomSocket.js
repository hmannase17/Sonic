import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { API_URL } from "./api";

export default function useRoomSocket(roomId, setRoom) {
  const socketRef = useRef(null);
  const [connection, setConnection] = useState({ roomId: null, status: "connecting" });
  const [clockOffset, setClockOffset] = useState(0);

  useEffect(() => {
    if (!roomId) return;

    const socket = io(API_URL || window.location.origin, {
      auth: { roomId },
      withCredentials: true,
      autoConnect: false,
    });
    socketRef.current = socket;
    let clockReady = false;

    // Estimate the server clock using the midpoint of the round trip
    const syncClock = () => {
      if (!socket.connected) return;

      const sentAt = Date.now();
      socket.timeout(4000).emit("room:clock", (error, serverTime) => {
        if (!error && socketRef.current === socket) {
          setClockOffset(serverTime - (sentAt + Date.now()) / 2);
        }
      });
    };

    socket.on("connect", () => {
      setConnection({ roomId, status: "connected" });
      syncClock();
    });

    socket.on("room:state", ({ room, serverTime }) => {
      setRoom(room);
      if (!clockReady) {
        clockReady = true;
        setClockOffset(serverTime - Date.now());
      }
    });

    socket.on("disconnect", () => {
      setConnection({ roomId, status: "reconnecting" });
    });

    socket.on("connect_error", (error) => {
      if (!socket.active) {
        setConnection({ roomId, status: "unavailable", message: error.message });
      }
    });

    socket.on("room:closed", (message) => {
      socket.disconnect();
      setConnection({ roomId, status: "unavailable", message });
    });

    socket.connect();
    const timer = setInterval(syncClock, 15000);

    return () => {
      clearInterval(timer);
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
    };
  }, [roomId, setRoom]);

  const sendPlayback = useCallback((command, onResult) => {
    const socket = socketRef.current;
    if (!socket?.connected) {
      onResult("Reconnect to the room before controlling playback.");
      return;
    }

    socket.timeout(4000).emit("room:playback", command, (error, result) => {
      if (socketRef.current !== socket) return;
      if (error) onResult("The room did not confirm the playback change.");
      else onResult(result.success ? "" : result.message);
    });
  }, []);

  return {
    connection: connection.roomId === roomId ? connection : { status: "connecting" },
    clockOffset,
    sendPlayback,
  };
}
