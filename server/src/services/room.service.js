import { rooms } from '../DB/rooms.js';
import { availableTracks } from '../DB/tracks.js';

// Room membership lives for the lifetime of this server process
const currentRooms = new Map();

export const getCurrentRoomId = (username) => currentRooms.get(username) ?? null;

export const setCurrentRoomId = (username, roomId) => {
    currentRooms.set(username, roomId);
};

export const clearCurrentRoomId = (username, roomId) => {
    if (currentRooms.get(username) === roomId) currentRooms.delete(username);
};

export const getPublicRoomState = (room) => {
    const { password, ...roomResponse } = room;
    return roomResponse;
};

export const removeRoomParticipant = (room, username) => {
    const index = room.participants.findIndex(participant => participant.username === username);
    if (index === -1) return false;

    room.participants.splice(index, 1);
    room.updatedAt = new Date();

    clearCurrentRoomId(username, room.roomId);

    if (!room.participants.length) {
        room.status = "inactive";
        rooms.splice(rooms.indexOf(room), 1);
    } else if (room.hostUsername === username) {
        room.participants[0].role = "host";
        room.hostUsername = room.participants[0].username;
    }

    return true;
};

// Use queued tracks first, otherwise use the catalog order
const getRoomPlaylist = (room) => {
    const tracks = (room.queue || [])
        .map(track => availableTracks.find(item => item.trackId === (track?.trackId || track?.id)))
        .filter(Boolean);
    return tracks.length ? tracks : availableTracks;
};

export const updateRoomPlayback = (room, username, command, now = Date.now()) => {
    if (room.hostUsername !== username) return "Only the host can control playback.";
    if (!command || typeof command !== "object") return "Invalid playback command.";

    const playback = room.playback;
    let { currentSongId, isPlaying, currentTime } = playback;
    if (isPlaying && playback.updatedAt) {
        currentTime += Math.max(0, now - new Date(playback.updatedAt).getTime()) / 1000;
    }

    switch (command.action) {
        case "select":
            if (!availableTracks.some(track => track.trackId === command.trackId)) return "Track is unavailable.";
            currentSongId = command.trackId;
            currentTime = 0;
            isPlaying = true;
            break;
        case "play":
        case "pause":
        case "seek":
            if (!currentSongId || command.trackId !== currentSongId) return "The current track has changed.";
            if (command.action === "seek") {
                if (!Number.isFinite(command.position) || command.position < 0 || command.position > 86400) {
                    return "Invalid playback position.";
                }
                currentTime = command.position;
            } else {
                isPlaying = command.action === "play";
            }
            break;
        case "ended":
        case "next":
        case "previous": {
            if (command.action === "ended" && (!isPlaying || command.trackId !== currentSongId)) {
                return "The current track has changed.";
            }
            const playlist = getRoomPlaylist(room);
            if (!playlist.length) return "There are no tracks available.";
            const index = playlist.findIndex(track => track.trackId === currentSongId);
            const next = command.action === "previous"
                ? (index < 0 ? playlist.length - 1 : (index - 1 + playlist.length) % playlist.length)
                : (index + 1) % playlist.length;
            currentSongId = playlist[next].trackId;
            currentTime = 0;
            isPlaying = true;
            break;
        }
        default:
            return "Invalid playback command.";
    }

    room.playback = {
        currentSongId,
        isPlaying,
        currentTime,
        updatedAt: new Date(now),
        updatedBy: username
    };
    room.updatedAt = room.playback.updatedAt;
    return null;
};
