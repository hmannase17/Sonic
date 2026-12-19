import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import { ENV } from '../lib/env.js';
import { rooms } from '../DB/rooms.js';
import { findUserByUsername } from '../DB/userStore.js';
import { getPublicRoomState, removeRoomParticipant, updateRoomPlayback } from '../services/room.service.js';

export const setupRoomSockets = (io) => {
    const disconnectTimers = new Map();
    const roomChannel = (roomId) => `room:${roomId}`;
    const memberKey = (roomId, username) => JSON.stringify([roomId, username]);

    // Only room members receive room state
    const publishRoom = (roomId) => {
        const room = rooms.find(room => room.roomId === roomId);
        const channel = roomChannel(roomId);
        const connections = Array.from(io.sockets.adapter.rooms.get(channel) || [])
            .map(id => io.sockets.sockets.get(id))
            .filter(Boolean);
        const connectedUsers = new Set(connections.map(socket => socket.data.username));
        const snapshot = room && {
            room: {
                ...getPublicRoomState(room),
                participants: room.participants.map(person => ({
                    ...person,
                    isConnected: connectedUsers.has(person.username)
                }))
            },
            serverTime: Date.now()
        };

        for (const socket of connections) {

            if (room?.participants.some(person => person.username === socket.data.username)) {
                socket.emit("room:state", snapshot);
            } else {
                socket.emit("room:closed", "You are no longer in this room.");
                socket.leave(channel);
            }
        }
    };

    io.engine.use(cookieParser());
    io.use(async (socket, next) => {
        let username;

        try {
            const token = socket.request.cookies.jwt;
            username = jwt.verify(token, ENV.JWT_SECRET).username;
        } catch (error) {
            return next(new Error("Sign in to connect to the room."));
        }

        let user;
        try {
            user = await findUserByUsername(username);
        } catch (error) {
            return next(new Error("Could not verify the account. Try reconnecting."));
        }

        const roomId = socket.handshake.auth.roomId;
        const room = rooms.find(room => room.roomId === roomId);
        const isMember = room?.participants.some(person => person.username === username);

        if (!isMember || !user) {
            return next(new Error("Join this room before listening."));
        }

        socket.data.username = username;
        socket.data.room = room;
        next();
    });

    io.on("connection", (socket) => {
        const { username, room } = socket.data;
        const { roomId } = room;
        const channel = roomChannel(roomId);
        const key = memberKey(roomId, username);

        clearTimeout(disconnectTimers.get(key));
        disconnectTimers.delete(key);
        socket.join(channel);
        publishRoom(roomId);

        socket.on("room:clock", (reply) => {
            if (typeof reply === "function") reply(Date.now());
        });

        socket.on("room:playback", (command, reply) => {
            if (typeof reply !== "function") return;
            if (!rooms.includes(room) || !socket.rooms.has(channel)) {
                return reply({ success: false, message: "You are no longer in this room." });
            }

            const error = updateRoomPlayback(room, username, command);
            if (error) return reply({ success: false, message: error });

            publishRoom(roomId);
            reply({ success: true });
        });

        socket.on("disconnect", () => {
            const connections = io.sockets.adapter.rooms.get(channel) || [];
            const stillConnected = Array.from(connections).some(id =>
                io.sockets.sockets.get(id)?.data.username === username
            );

            if (stillConnected || !rooms.includes(room) || !room.participants.some(person => person.username === username)) return;

            publishRoom(roomId);

            // Give the listener time to refresh or reconnect before removing them
            clearTimeout(disconnectTimers.get(key));
            const timer = setTimeout(() => {
                disconnectTimers.delete(key);
                if (rooms.includes(room) && removeRoomParticipant(room, username)) {
                    publishRoom(roomId);
                }
            }, 15000);
            timer.unref();
            disconnectTimers.set(key, timer);
        });
    });

    return publishRoom;
};
